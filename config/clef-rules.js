function OnSignerStartup(req) {
	console.log("Signer starting up:", JSON.stringify(req, null, 2));
	return { approve: true };
}

function ApproveListing() {
	return "Approve"
}

// ApproveSignData gates block sealing. It used to compare block numbers only:
//
//     if (number > latest) { storage.put('lastblock', number); return 'Approve' }
//
// That is unsafe on a reorg. If the node signed block N on a branch that later
// lost, the watermark stays at N; Clique then asks for block N again on the new
// branch and the strict '>' refuses forever, so the node never seals again.
// On 2026-12-21 a three-way fork at 8856609 produced exactly that: every signer
// had already bumped lastblock to 8856610, and the chain stalled.
//
// The watermark is now (number, hash): a higher number is always approved, and
// the same number is approved again only when it is a *different* block (a
// reorg), never for the identical header we already signed.
function ApproveSignData(r) {
	if (r.content_type != 'application/x-clique-header') {
		return 'Reject';
	}
	for (var i = 0; i < r.messages.length; i++) {
		var msg = r.messages[i];
		if (msg.name == 'Clique header' && msg.type == 'clique') {
			// msg.value looks like: "clique header 8856610 [0x1f2e...]"
			var parts = String(msg.value).split(' ');
			var number = parseInt(parts[2], 10);
			var hash = (parts[3] || '').replace(/^\[/, '').replace(/\]$/, '').toLowerCase();
			var latest = parseInt(storage.get('lastblock'), 10) || 0;
			var lastHash = String(storage.get('lasthash') || '').toLowerCase();
			console.log('number', number, 'latest', latest, 'hash', hash, 'lasthash', lastHash);
			if (isNaN(number)) {
				return 'Reject';
			}
			var sameHeightReorg = (number == latest) && hash != '' && hash != lastHash;
			if (number > latest || sameHeightReorg) {
				storage.put('lastblock', number);
				if (hash != '') {
					storage.put('lasthash', hash);
				}
				return 'Approve';
			}
		}
	}
	return 'Reject';
}
