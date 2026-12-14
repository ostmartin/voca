use tauri_specta::{Builder, Commands, ErrorHandlingMode, collect_commands};

fn builder(commands: Commands<tauri::Wry>) -> Builder<tauri::Wry> {
    Builder::new()
        .commands(commands)
        .error_handling(ErrorHandlingMode::Throw)
        // Playback returns Unix milliseconds, within JavaScript's safe integer range.
        .dangerously_cast_bigints_to_number()
}

// IPC group names define the frontend import paths independently of Rust modules.
macro_rules! ipc_commands {
    ($($group:literal => [$($($path:ident)::+),+ $(,)?]),+ $(,)?) => {
        pub(crate) fn command_builder() -> Builder<tauri::Wry> {
            builder(collect_commands![$($($($path)::+),+),+])
        }

        #[cfg(test)]
        fn binding_modules() -> impl Iterator<Item = (&'static str, Builder<tauri::Wry>)> {
            [$(
                ($group, builder(collect_commands![$($($path)::+),+])),
            )+].into_iter()
        }
    };
}

ipc_commands! {
    "gemini" => [crate::gemini::commands::gemini_model],
    "speaking-session" => [
        crate::speaking_session::commands::load_sessions,
        crate::speaking_session::commands::select_session,
        crate::speaking_session::commands::session_reply,
        crate::speaking_session::commands::finish_session,
        crate::speaking_session::commands::record_reply_latency,
    ],
    "recording" => [
        crate::voice::commands::start_recording,
        crate::voice::commands::stop_recording,
    ],
    "playback" => [crate::voice::commands::speak],
}

#[cfg(test)]
mod tests {
    use specta_typescript::Typescript;
    use std::{
        fs, io,
        path::{Path, PathBuf},
    };
    use tauri_specta::{BuilderConfiguration, LanguageExt};

    const BINDINGS_ROOT: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../src/ipc");

    struct CheckCommands;

    impl LanguageExt for CheckCommands {
        type Error = io::Error;

        fn export(self, config: &BuilderConfiguration, path: &Path) -> io::Result<()> {
            let source = fs::read_to_string(path)?;
            let actual = generated_commands(&source).ok_or_else(|| {
                io::Error::new(io::ErrorKind::InvalidData, "invalid commands export")
            })?;
            let mut expected: Vec<_> = config
                .commands
                .iter()
                .map(|command| {
                    let accessor = config
                        .function_casing
                        .apply(config.command_accessor_name(command));
                    (accessor.into_owned(), command.name().to_owned())
                })
                .collect();
            expected.sort_unstable();

            if actual != expected {
                return Err(io::Error::new(
                    io::ErrorKind::InvalidData,
                    format!("expected {expected:?}, found {actual:?} (accessor, IPC name)"),
                ));
            }
            Ok(())
        }
    }

    fn generated_commands(source: &str) -> Option<Vec<(String, String)>> {
        // Read the commands object emitted by the pinned Specta TypeScript exporter.
        let (_, body) = source.split_once("export const commands = {\n")?;
        let (body, _) = body.split_once("\n};")?;
        let mut commands = Vec::new();
        for line in body.lines().map(str::trim) {
            if line.is_empty() || line.starts_with("/**") || line.starts_with('*') {
                continue;
            }
            let (accessor, wrapper) = line.split_once(": ")?;
            let (_, invocation) = wrapper.split_once("__TAURI_INVOKE<")?;
            let (_, arguments) = invocation.split_once(">(")?;
            let name = serde_json::Deserializer::from_str(arguments)
                .into_iter::<String>()
                .next()?
                .ok()?;
            commands.push((accessor.to_owned(), name));
        }
        commands.sort_unstable();
        Some(commands)
    }

    fn binding_files() -> Vec<(PathBuf, super::Builder<tauri::Wry>)> {
        super::binding_modules()
            .map(|(group, builder)| {
                (
                    Path::new(BINDINGS_ROOT).join(group).join("index.ts"),
                    builder,
                )
            })
            .collect()
    }

    fn stale_bindings(bindings: &[(PathBuf, super::Builder<tauri::Wry>)]) -> Vec<PathBuf> {
        let entries = match fs::read_dir(BINDINGS_ROOT) {
            Ok(entries) => entries,
            Err(error) if error.kind() == io::ErrorKind::NotFound => return Vec::new(),
            Err(error) => panic!("failed to read IPC bindings directory: {error}"),
        };

        entries
            .map(|entry| entry.expect("failed to read IPC bindings entry"))
            .filter(|entry| {
                entry
                    .file_type()
                    .expect("failed to read IPC entry type")
                    .is_dir()
            })
            .map(|entry| entry.path().join("index.ts"))
            .filter(|path| !bindings.iter().any(|(expected, _)| expected == path))
            .filter(|path| {
                fs::read_to_string(path).is_ok_and(|source| {
                    source.starts_with("// This file has been generated by Tauri Specta.")
                })
            })
            .collect()
    }

    #[test]
    #[ignore = "regenerates the tracked TypeScript bindings"]
    fn export_ipc_bindings() {
        let bindings = binding_files();
        for (path, builder) in &bindings {
            builder
                .export(Typescript::default(), path)
                .unwrap_or_else(|error| panic!("failed to export {}: {error}", path.display()));
        }
        for path in stale_bindings(&bindings) {
            fs::remove_file(&path)
                .unwrap_or_else(|error| panic!("failed to remove {}: {error}", path.display()));
        }
    }

    #[test]
    #[ignore = "checks the tracked TypeScript bindings without regenerating"]
    fn check_ipc_bindings() {
        println!("Checking generated commands against the Rust IPC registry.");
        let bindings = binding_files();
        let stale = stale_bindings(&bindings);
        let root = Path::new(BINDINGS_ROOT);
        let mut matches = stale.is_empty();

        for (path, builder) in &bindings {
            let label = path
                .strip_prefix(root)
                .expect("binding path must be under src/ipc")
                .display();
            match builder.export(CheckCommands, path) {
                Ok(()) => println!("{label}: commands match."),
                Err(error)
                    if matches!(
                        error.kind(),
                        io::ErrorKind::NotFound | io::ErrorKind::InvalidData
                    ) =>
                {
                    println!("{label}: {error}");
                    matches = false;
                }
                Err(error) => panic!("failed to check {label}: {error}"),
            }
        }
        for path in stale {
            println!("Unexpected generated binding: {}", path.display());
        }

        assert!(
            matches,
            "Generated bindings do not match Rust IPC commands. Run `bun specta-bindings:generate` and stage the updated bindings before committing."
        );
        println!("All command groups match.");
    }
}
