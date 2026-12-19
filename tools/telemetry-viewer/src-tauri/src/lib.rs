mod catalog;
mod grpc;
mod proto;
mod types;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Keep your existing .manage(...), .setup(...), and .invoke_handler(...) here
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
