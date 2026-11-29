{
  description = "KAOS Code development flake";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  };

  outputs =
    { self, nixpkgs, ... }:
    let
      systems = [
        "aarch64-linux"
        "x86_64-linux"
        "aarch64-darwin"
      ];
      forEachSystem = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
      rev = self.shortRev or self.dirtyShortRev or "dirty";
    in
    {
      devShells = forEachSystem (pkgs: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            bun
            nodejs
            pkg-config
            openssl
            git
          ];
        };
      });

      overlays = {
        default =
          final: _prev:
          let
            node_modules = final.callPackage ./nix/node_modules.nix {
              inherit rev;
            };
            kaosCode = final.callPackage ./nix/kaos-code.nix {
              inherit node_modules;
            };
          in
          {
            "kaos-code" = kaosCode;
            "kaos-code-desktop" = final.callPackage ./nix/desktop.nix {
              inherit kaosCode;
            };
          };
      };

      packages = forEachSystem (
        pkgs:
        let
          node_modules = pkgs.callPackage ./nix/node_modules.nix {
            inherit rev;
          };
          kaosCode = pkgs.callPackage ./nix/kaos-code.nix {
            inherit node_modules;
          };
        in
        {
          default = kaosCode;
          "kaos-code" = kaosCode;
          "kaos-code-desktop" = pkgs.callPackage ./nix/desktop.nix {
            inherit kaosCode;
          };
          # Updater derivation with fakeHash - build fails and reveals correct hash
          node_modules_updater = node_modules.override {
            hash = pkgs.lib.fakeHash;
          };
        }
      );
    };
}
