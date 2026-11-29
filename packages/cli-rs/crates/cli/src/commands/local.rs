use std::time::Duration;

use kaos_code_api::client::Client;
use kaos_code_api::generated::ModelListInput;
use kaos_code_api::transport;
use kaos_code_util::{bail, error};
use serde_json::Value;

use super::Context;
use super::client::{block_on, connect, here, locale_compare};
use super::models::data;
use crate::args::LocalArgs;
use crate::output::print;

#[derive(Clone, Copy)]
struct Runtime {
    id: &'static str,
    name: &'static str,
    url: &'static str,
    start: &'static str,
    model: &'static str,
    base_url: &'static str,
}

const RUNTIMES: [Runtime; 3] = [
    Runtime {
        id: "ollama",
        name: "Ollama",
        url: "http://127.0.0.1:11434/api/tags",
        start: "ollama serve",
        model: "ollama pull <model>",
        base_url: "http://127.0.0.1:11434/v1",
    },
    Runtime {
        id: "lmstudio",
        name: "LM Studio",
        url: "http://127.0.0.1:1234/api/v1/models",
        start: "Start the LM Studio server",
        model: "Download a model in LM Studio",
        base_url: "http://127.0.0.1:1234/v1",
    },
    Runtime {
        id: "vllm",
        name: "vLLM",
        url: "http://127.0.0.1:8000/health",
        start: "vllm serve <model>",
        model: "Load a model with vllm serve",
        base_url: "http://127.0.0.1:8000/v1",
    },
];

pub fn run(context: &Context, args: &LocalArgs) -> error::Result<()> {
    let selected: Vec<Runtime> = match args.provider.as_deref() {
        None => RUNTIMES.to_vec(),
        Some(id) => match RUNTIMES.iter().find(|runtime| runtime.id == id) {
            Some(runtime) => vec![*runtime],
            None => {
                let ids: Vec<&str> = RUNTIMES.iter().map(|runtime| runtime.id).collect();
                bail!("Unknown local runtime \"{id}\". Choose one of {}.", ids.join(", "))
            }
        },
    };
    let response = block_on(async {
        let server = connect(context).await?;
        super::client::wait_for_plugins(&server.client, Some(here()?)).await;
        let input = ModelListInput { location: Some(here()?), types: None };
        Ok::<_, error::Error>(server.client.json::<Value>(Client::model_list_call(&input)?).await?)
    })??;
    let http = transport::http_client();
    let blocks = block_on(async {
        let mut blocks = Vec::new();
        for runtime in selected {
            let mut discovered: Vec<String> = data(&response)
                .iter()
                .filter(|model| model["providerID"].as_str() == Some(runtime.id))
                .map(|model| {
                    let provider = model["providerID"].as_str().unwrap_or("undefined");
                    let id = model["id"].as_str().unwrap_or("undefined");
                    format!("{provider}/{id}")
                })
                .collect();
            discovered.sort_by(|a, b| locale_compare(a, b));
            let reachable = transport::fetch(http.get(runtime.url).timeout(Duration::from_millis(1500)))
                .await
                .map(|response| response.status().is_success())
                .unwrap_or(false);
            blocks.push(status(runtime, &discovered, reachable));
        }
        Ok::<_, error::Error>(blocks)
    })??;
    print(&format!(
        "{}\nNext: run kaos-code models or use /models to select a discovered model.\n",
        blocks.join("\n\n")
    ))
}

fn status(runtime: Runtime, discovered: &[String], reachable: bool) -> String {
    let mut lines = vec![
        format!("{} ({})", runtime.name, runtime.id),
        format!("  status: {} {}", runtime.url, if reachable { "reachable" } else { "unreachable" }),
        format!(
            "  models: {}",
            if discovered.is_empty() { "none discovered".to_owned() } else { discovered.join(", ") }
        ),
    ];
    if !reachable {
        lines.push(format!("  start: {}", runtime.start));
        lines.push(format!("  model: {}", runtime.model));
        lines.push(format!(
            "  remote: set providers.{}.settings.baseURL to {} in kaos-code.json",
            runtime.id, runtime.base_url
        ));
    }
    lines.join("\n")
}
