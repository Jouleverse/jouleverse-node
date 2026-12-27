# jouleverse-node

Binary and config files for running jouleverse nodes. env: ubuntu:20.04 (docker).

## revision history

unreleased
- fix clef-rules.js stalling the whole network after a reorg: `ApproveSignData` used to
  compare block numbers only (`number > lastblock`), so once a node signed block N on a
  branch that lost the reorg it could never sign N again on the winning branch and the
  chain stalled (2026-12-21, three-way fork at 8856609). the watermark is now
  (number, hash): a higher number is approved as before, and the same number is
  approved again only when the header hash differs from the one last signed -- i.e. for
  a reorg, never for the identical header. `miner_init.sh` EXPECTED_HASH updated to the
  new ruleset sha256, so `miner_init.sh` will re-attest automatically; existing nodes
  must re-run `miner_init.sh` (or `clef attest <sha256>`) with the clef password.
- miner bootstrap entry for this node now uses the DNS name `j.node.blockcoach.com`
  instead of the local alias `jiaolian.miner`. DNS for `jnode.blockcoach.com` and
  `j.node.blockcoach.com` was restored on 2026-12-27; the `jiaolian.miner` pin in
  `docker-compose-miner.yml` `extra_hosts` is kept so older configs still resolve.

2026.12.18 (preview)
- gray-test preview of geth 1.11.5-jouleverse, not a formal release
- use geth 1.11.5-jouleverse
- transfer rules are derived from the chain ID in code, so BlindSync/LimitTransfer in the toml no longer decide consensus
- optional fee recipient address (dormant on 3666 in this release)
- block vanity opens with JVL1 so upgraded signers can be counted on chain
- jnode scripts: no sudo (relies on the docker group), `docker compose` with `docker-compose` fallback, works without a TTY
- jnode start/stop accept `node` / `signer`: `jnode start signer` starts clef only, `jnode start node` starts geth only (refuses unless the signer is running and healthy), `jnode stop node` stops geth only, `jnode stop signer` stops clef only (refuses while geth is running); bare `start`/`stop` keep the old whole-node behaviour in the correct order
- containers run as the node owner (`user: ${JNODE_UID:-1000}:${JNODE_GID:-1001}`) instead of root, so nothing under `~/data` is created root-owned; set `JNODE_UID`/`JNODE_GID` if your node user is not uid 1000 / gid 1001
- clef IPC lives under `/data/clef` (`--signer=/data/clef/clef.ipc`), the `~/data/clef:/root/.clef` mount is gone
- clef writes an audit log to `/data/clef/audit.log`
- miner bootstrap list now uses the alias `jiaolian.miner` for this node instead of `jnode.blockcoach.com`
  (that DNS record no longer exists, and a failed bootstrap lookup makes geth exit on start); the alias is
  pinned to the IP in `docker-compose-miner.yml` `extra_hosts` — update that line if the host IP changes
  (superseded in unreleased: the DNS name is back and the toml now uses `j.node.blockcoach.com`)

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

## run as a non-root user

The compose files run both containers as `${JNODE_UID:-1000}:${JNODE_GID:-1001}`, which matches the
default `ubuntu` user on Ubuntu. If your node user has a different uid/gid, export `JNODE_UID` and
`JNODE_GID` before `jnode start`, or edit the two `user:` lines.

If you are upgrading from a package that ran the containers as root, fix the file ownership first:

```bash
sudo find ~/data -user root -exec chown "$USER:$USER" {} +
```

## change tag

never forget to update tag to the release date like this:

sed -i 's/20260129/20261218/g' config/node-mainnet-miner.toml config/node-testnet.toml config/node-mainnet-witness.toml docker-compose-witness.yml docker-compose-miner.yml

## contributors

- Evan Liu 🆔J25 (evan.j)
