# jouleverse-node

Binary and config files for running jouleverse nodes. env: ubuntu:20.04 (docker).

## revision history

2026.12.28 (20260129-fix)
- fix clef-rules.js stalling the whole network after a reorg: `ApproveSignData` used to
  compare block numbers only (`number > lastblock`), so once a node signed block N on a
  branch that lost the reorg it could never sign N again on the winning branch and the
  chain stalled (2026-12-21, three-way fork at 8856609). the watermark is now
  (number, hash): a higher number is approved as before, and the same number is
  approved again only when the header hash differs from the one last signed -- i.e. for
  a reorg, never for the identical header. `miner_init.sh` EXPECTED_HASH updated to the
  new ruleset sha256 (8fb4d2c9...), so `miner_init.sh` will attest the new ruleset
  automatically; existing installs must re-run `miner_init.sh` (or `clef attest
  <sha256>`) with the clef password once.

2026.1.29
- improve clef init process and config directory setup
- improve miner init script to be flexibly init only clef and/or geth
- improve clef rules security

2026.1.28
- downgrade docker image requirement from ubuntu 22.04 to 20.04
- fix ~ to $HOME in docker-compose config for root run
- improve security for clef-rules.js

2026.1.26
- fix docker-compose permission issue
- fix version tag x20260126
- update bootnode lists
- integrate clef signer for geth miner
- wrap jnode mgmt scripts for easier node operation

2026.1.25
- clean up bootnodes
- integrate clef for miner
- use docker compose
- scripts for easier jnode mgmt

2024.2.29
- use geth 1.11.4-jouleverse with tag support
- fix enode for bootnode-koant and bootnode-wenqinghuo in witness config

2024.1.15
- fill all 11 ledger nodes to miner config
- fill all 7 bootnode-witness nodes to witness config

2024.1.3
- remove bootnode.j.blockcoach.com from witness node config
- add new 4 miner nodes to miner node config

2023.10.7
- for docker use

## change tag

never forget to update tag to the release date like this:

sed -i 's/20260128/20260129/g' config/node-mainnet-miner.toml config/node-testnet.toml config/node-mainnet-witness.toml docker-compose-witness.yml docker-compose-miner.yml

## contributors

- Evan Liu 🆔J25 (evan.j)
