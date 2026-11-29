{
  lib,
  stdenvNoCC,
  callPackage,
  bun,
  nodejs,
  sysctl,
  makeBinaryWrapper,
  models-dev,
  ripgrep,
  wayland,
  installShellFiles,
  versionCheckHook,
  writableTmpDirAsHomeHook,
  node_modules ? callPackage ./node_modules.nix { },
}:
stdenvNoCC.mkDerivation (finalAttrs: {
  pname = "kaos-code";
  inherit (node_modules) version src;
  inherit node_modules;

  nativeBuildInputs = [
    bun
    nodejs # for patchShebangs node_modules
    installShellFiles
    makeBinaryWrapper
    models-dev
    writableTmpDirAsHomeHook
  ];

  postPatch = ''
    # NOTE: Relax Bun version check to be a warning instead of an error
    substituteInPlace packages/script/src/index.ts \
      --replace-fail 'throw new Error(`This script requires bun@''${expectedBunVersionRange}' \
                     'console.warn(`Warning: This script requires bun@''${expectedBunVersionRange}'
  '';

  configurePhase = ''
    runHook preConfigure

    cp -R ${finalAttrs.node_modules}/. .
    patchShebangs node_modules
    patchShebangs packages/*/node_modules

    runHook postConfigure
  '';

  env.MODELS_DEV_API_JSON = "${models-dev}/dist/_api.json";
  env.KAOS_CODE_DISABLE_MODELS_FETCH = true;
  env.KAOS_CODE_VERSION = finalAttrs.version;
  env.KAOS_CODE_CHANNEL = "prod";
  env.NODE_OPTIONS = "--max-old-space-size=4096";

  buildPhase = ''
    runHook preBuild

    cd ./packages/cli
    bun --bun ./script/build.ts --single --skip-install

    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall

    install -Dm755 dist/cli-*/bin/kaos-code $out/bin/kaos-code

    # OpenTUI dlopens Wayland for clipboard images.
    wrapProgram $out/bin/kaos-code \
      --prefix PATH : ${
        lib.makeBinPath (
          [
            ripgrep
          ]
          # bun runs sysctl to detect if running on rosetta2
          ++ lib.optional stdenvNoCC.hostPlatform.isDarwin sysctl
        )
      } ${lib.optionalString stdenvNoCC.hostPlatform.isLinux ''
        --prefix LD_LIBRARY_PATH : ${lib.makeLibraryPath [ wayland ]}
      ''}

    ln -s kaos-code $out/bin/kaos-code2
    # Deprecated compatibility alias for existing shell profiles.
    ln -s kaos-code $out/bin/opencode2

    runHook postInstall
  '';

  postInstall = lib.optionalString (stdenvNoCC.buildPlatform.canExecute stdenvNoCC.hostPlatform) ''
    # v2 dropped the `completion` subcommand; --completions is the global flag.
    # --completions also accepts sh, which emits the same script as bash.
    # staged to files, substitute below rejects anything that is not a regular file
    $out/bin/kaos-code --completions bash > kaos-code.bash
    $out/bin/kaos-code --completions zsh > _kaos-code
    $out/bin/kaos-code --completions fish > kaos-code.fish

    installShellCompletion --cmd kaos-code \
      --bash kaos-code.bash \
      --fish kaos-code.fish \
      --zsh _kaos-code

    # KAOS_CODE_CLI_NAME is a build-time define, so the alias completions are
    # renamed rather than regenerated. --replace-fail is a global literal
    # substitution, so any lowercase kaos-code that later appears in a
    # description or help text ships with the alias name in that copy.
    substitute kaos-code.bash kaos-code2.bash --replace-fail kaos-code kaos-code2
    substitute _kaos-code _kaos-code2 --replace-fail kaos-code kaos-code2
    substitute kaos-code.fish kaos-code2.fish --replace-fail kaos-code kaos-code2

    installShellCompletion --cmd kaos-code2 \
      --bash kaos-code2.bash \
      --fish kaos-code2.fish \
      --zsh _kaos-code2

    # Deprecated compatibility alias for existing shell profiles.
    substitute kaos-code.bash opencode2.bash --replace-fail kaos-code opencode2
    substitute _kaos-code _opencode2 --replace-fail kaos-code opencode2
    substitute kaos-code.fish opencode2.fish --replace-fail kaos-code opencode2

    installShellCompletion --cmd opencode2 \
      --bash opencode2.bash \
      --fish opencode2.fish \
      --zsh _opencode2
  '';

  nativeInstallCheckInputs = [
    versionCheckHook
    writableTmpDirAsHomeHook
  ];
  doInstallCheck = true;
  versionCheckKeepEnvironment = [ "HOME" "KAOS_CODE_DISABLE_MODELS_FETCH" ];
  versionCheckProgramArg = "--version";

  passthru = {
    env = finalAttrs.env;
  };

  meta = {
    description = "The open source coding agent";
    homepage = "https://kaos-code.ai";
    license = lib.licenses.mit;
    mainProgram = "kaos-code";
    inherit (node_modules.meta) platforms;
  };
})
