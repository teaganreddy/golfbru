// Records an animated HTML page into an H.264 MP4, frame by frame.
// The page must define window.DURATION (seconds) and window.render(t) which draws time t.
//
//   swift render-video.swift <page.html> <hash> <out.mp4> [width] [height] [fps]

import AVFoundation
import Cocoa
import WebKit

let args = CommandLine.arguments
guard args.count >= 4 else {
  print("usage: render-video.swift page.html hash out.mp4 [width height fps]")
  exit(1)
}
let page = URL(fileURLWithPath: args[1])
let pageHash = args[2]
let out = URL(fileURLWithPath: args[3])
let width = args.count > 4 ? Int(args[4])! : 1080
let height = args.count > 5 ? Int(args[5])! : 1920
let fps = args.count > 6 ? Int32(args[6])! : 30

final class Recorder: NSObject, WKNavigationDelegate {
  let window: NSWindow
  let web: WKWebView

  override init() {
    let rect = NSRect(x: -10000, y: -10000, width: width, height: height)
    window = NSWindow(contentRect: rect, styleMask: [.borderless], backing: .buffered, defer: false)
    web = WKWebView(frame: NSRect(x: 0, y: 0, width: width, height: height))
    super.init()
    window.contentView = web
    window.orderFrontRegardless()
    web.navigationDelegate = self
    var comps = URLComponents(url: page, resolvingAgainstBaseURL: false)!
    comps.fragment = pageHash
    web.loadFileURL(comps.url!, allowingReadAccessTo: page.deletingLastPathComponent())
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    Task { @MainActor in
      do {
        try await self.record()
        exit(0)
      } catch {
        print("error: \(error)")
        exit(1)
      }
    }
  }

  @MainActor func record() async throws {
    // Give web fonts and images a moment to settle.
    try await Task.sleep(nanoseconds: 400_000_000)
    let duration = (try await web.evaluateJavaScript("window.DURATION") as? Double) ?? 10
    let frames = Int(duration * Double(fps))

    try? FileManager.default.removeItem(at: out)
    let writer = try AVAssetWriter(outputURL: out, fileType: .mp4)
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
      AVVideoCodecKey: AVVideoCodecType.h264,
      AVVideoWidthKey: width,
      AVVideoHeightKey: height,
      AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 12_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
      ],
    ])
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
      kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
      kCVPixelBufferWidthKey as String: width,
      kCVPixelBufferHeightKey as String: height,
    ])
    writer.add(input)
    writer.startWriting()
    writer.startSession(atSourceTime: .zero)

    let config = WKSnapshotConfiguration()
    config.snapshotWidth = NSNumber(value: width)
    config.afterScreenUpdates = true

    for i in 0..<frames {
      let t = Double(i) / Double(fps)
      _ = try await web.evaluateJavaScript("window.render(\(t)); 0")
      let image = try await web.takeSnapshot(configuration: config)
      guard let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }

      while !input.isReadyForMoreMediaData { try await Task.sleep(nanoseconds: 2_000_000) }
      var buffer: CVPixelBuffer?
      CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
      guard let pb = buffer else { continue }
      CVPixelBufferLockBaseAddress(pb, [])
      let ctx = CGContext(
        data: CVPixelBufferGetBaseAddress(pb), width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(pb), space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
      ctx.interpolationQuality = .high
      ctx.draw(cg, in: CGRect(x: 0, y: 0, width: width, height: height))
      CVPixelBufferUnlockBaseAddress(pb, [])
      adaptor.append(pb, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps))
      if i % 60 == 0 { print("frame \(i)/\(frames)") }
    }

    input.markAsFinished()
    await writer.finishWriting()
    print("wrote \(out.path) (\(frames) frames)")
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let recorder = Recorder()
app.run()
