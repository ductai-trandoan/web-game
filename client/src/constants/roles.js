export function getRoleMeta(rolesByKey, roleKey) {
	const def = rolesByKey?.[roleKey] || null;
	if (!roleKey && !def) {
		return {
			group: 'SPECIALIST',
			shortLabel: 'Đặc Thù',
			fullLabel: 'Đặc Thù',
			dmgLabel: 'Hỗn Hợp',
			color: '#c084fc',
			passive: 'Cơ chế chiến đấu đặc biệt.',
		};
	}
	const key = String(roleKey || '');
	let group = 'SPECIALIST';
	let shortLabel = 'Đặc Thù';
	let color = '#c084fc';
	if (key.startsWith('TANK_')) {
		group = 'TANK';
		shortLabel = 'Đỡ Đòn';
		color = '#60a5fa';
	} else if (key.startsWith('FIGHTER_')) {
		group = 'FIGHTER';
		shortLabel = 'Đấu Sĩ';
		color = '#fb923c';
	} else if (key.startsWith('ASSASSIN_')) {
		group = 'ASSASSIN';
		shortLabel = 'Sát Thủ';
		color = '#f472b6';
	} else if (key.startsWith('MARKSMAN_')) {
		group = 'MARKSMAN';
		shortLabel = 'Xạ Thủ';
		color = '#4ade80';
	} else if (key.startsWith('CASTER_')) {
		group = 'CASTER';
		shortLabel = 'Thuật Sư';
		color = '#38bdf8';
	}

	const dmgLabel = key.endsWith('_AP') ? 'Phép' : key.endsWith('_HYBRID') ? 'Hỗn Hợp' : 'Vật Lí';
	const parts = [];
	if (def) {
		if (def.manaPerAttack > 0) parts.push(`+${def.manaPerAttack} NL/đòn`);
		if (def.isTank) parts.push('+5 NL khi bị đánh, dễ bị nhắm');
		if (def.passiveManaRegen > 0) parts.push(`+${def.passiveManaRegen} NL/s`);
		if (def.bonusAttackSpeed > 0) parts.push(`+${Math.round(def.bonusAttackSpeed * 100)}% Tốc đánh`);
		if (def.targetPriority < 0) parts.push('Ít bị nhắm mục tiêu');
	}
	return {
		group,
		shortLabel,
		fullLabel: def?.displayName || `${shortLabel} ${dmgLabel}`,
		dmgLabel,
		color,
		passive: parts.join(' · ') || 'Cơ chế năng lượng & lối đánh riêng',
	};
}
