fn main() {
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("macos") {
        println!("cargo:rerun-if-changed=native/Voice.m");
        println!("cargo:rerun-if-changed=Info.plist");
        cc::Build::new()
            .file("native/Voice.m")
            .flag("-fobjc-arc")
            .flag("-fblocks")
            .flag("-mmacosx-version-min=13.0")
            .compile("voca_voice");
        for framework in ["Foundation", "AVFoundation", "Speech"] {
            println!("cargo:rustc-link-lib=framework={framework}");
        }
    }
    tauri_build::build()
}
