import SwiftUI

// Test screen: proves the watch app builds and installs. The real hole screen comes next.
struct ContentView: View {
  var body: some View {
    VStack(spacing: 6) {
      Image(systemName: "flag.fill")
        .font(.system(size: 28))
        .foregroundStyle(Color(red: 0x12 / 255, green: 0xA1 / 255, blue: 0x50 / 255))
      Text("GolfBru")
        .font(.system(size: 24, weight: .bold))
      Text("Howzit, bru")
        .font(.system(size: 15))
        .foregroundStyle(.secondary)
    }
  }
}

#Preview {
  ContentView()
}
