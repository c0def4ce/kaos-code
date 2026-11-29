fn main() {
    if let Err(error) = kaos_code_pty::client::run_cli() {
        eprintln!("error: {error:#}");
        std::process::exit(1);
    }
}
