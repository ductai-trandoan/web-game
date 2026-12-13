import React from 'react';

function SvgBase({ children, size = 14, className = '', title = '' }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className ? `ui-svg ${className}` : 'ui-svg'}
			aria-hidden={title ? undefined : 'true'}
			role={title ? 'img' : undefined}
		>
			{title ? <title>{title}</title> : null}
			{children}
		</svg>
	);
}

export function SwordsIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M5 19L19 5M15 5h4v4M14 14l5 5M5 5l5 5M9 5H5v4M5 14l2 2" />
		</SvgBase>
	);
}

export function CoinIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon points="12,2 20,7 20,17 12,22 4,17 4,7" />
			<polygon points="12,6 16,9 16,15 12,18 8,15 8,9" fill="currentColor" fillOpacity="0.22" />
		</SvgBase>
	);
}

export function HeartIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path
				d="M12 20.5L4.5 13C2.5 11 2.5 7.5 4.8 5.6C7 3.8 10 4.5 12 7C14 4.5 17 3.8 19.2 5.6C21.5 7.5 21.5 11 19.5 13L12 20.5Z"
				fill="currentColor"
				fillOpacity="0.24"
			/>
		</SvgBase>
	);
}

export function CrystalIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon points="12,2 19,9 12,22 5,9" fill="currentColor" fillOpacity="0.2" />
			<path d="M5 9h14M12 2v20" />
		</SvgBase>
	);
}

export function HexIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7" fill="currentColor" fillOpacity="0.22" />
		</SvgBase>
	);
}

export function BoltIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="currentColor" fillOpacity="0.22" />
		</SvgBase>
	);
}

export function RefreshIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M20 6v5h-5M4 18v-5h5" />
			<path d="M6.5 9A7 7 0 0 1 19 8M17.5 15A7 7 0 0 1 5 16" />
		</SvgBase>
	);
}

export function LockIcon({ locked = true, size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<rect x="5" y="11" width="14" height="10" rx="1" fill="currentColor" fillOpacity="0.16" />
			{locked ? (
				<path d="M8 11V7a4 4 0 0 1 8 0v4" />
			) : (
				<path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
			)}
		</SvgBase>
	);
}

export function PinIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M12 17v5M7 4h10l-1.5 6 2.5 3H6l2.5-3z" fill="currentColor" fillOpacity="0.2" />
		</SvgBase>
	);
}

export function ShieldIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" fill="currentColor" fillOpacity="0.18" />
		</SvgBase>
	);
}

export function AnvilIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M3 8h15l3 2.5L18 13H9l-1 4h9v3H5v-3l2-4H4L3 8z" fill="currentColor" fillOpacity="0.22" />
		</SvgBase>
	);
}

export function RemoverIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M6 4a5 5 0 0 0 0 8l6 4 6-4a5 5 0 0 0 0-8M8 16l-2 5M16 16l2 5" />
		</SvgBase>
	);
}

export function WheelIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<circle cx="12" cy="12" r="9" />
			<circle cx="12" cy="12" r="2.5" />
			<path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21" />
		</SvgBase>
	);
}

export function HomeIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
		</SvgBase>
	);
}

export function EyeIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" />
			<circle cx="12" cy="12" r="2.8" />
		</SvgBase>
	);
}

export function CheckIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polyline points="4,12 10,18 20,6" />
		</SvgBase>
	);
}

export function CloseIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M6 6l12 12M18 6L6 18" />
		</SvgBase>
	);
}

export function StarIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon
				points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"
				fill="currentColor"
				fillOpacity="0.28"
			/>
		</SvgBase>
	);
}

export function SparkIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor" fillOpacity="0.24" />
		</SvgBase>
	);
}

export function TargetIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<circle cx="12" cy="12" r="8" />
			<circle cx="12" cy="12" r="3" />
		</SvgBase>
	);
}

export function BagIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M6 8h12l1 12H5L6 8z" fill="currentColor" fillOpacity="0.16" />
			<path d="M9 8V6a3 3 0 0 1 6 0v2" />
		</SvgBase>
	);
}

export function FlameIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7.5 0 2 1.5 3 2.5 3 0-2.5 0-4.5 0-6.5z" fill="currentColor" fillOpacity="0.25" />
		</SvgBase>
	);
}

export function DropIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z" fill="currentColor" fillOpacity="0.25" />
		</SvgBase>
	);
}

export function ChatIcon({ size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<path d="M4 5h16v11H9l-5 4V5z" fill="currentColor" fillOpacity="0.16" />
		</SvgBase>
	);
}

export function SendIcon({ size = 13, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon points="3,4 21,12 3,20 7,12" fill="currentColor" fillOpacity="0.24" />
		</SvgBase>
	);
}

export function VolumeIcon({ muted = false, size = 14, className = '' }) {
	return (
		<SvgBase size={size} className={className}>
			<polygon points="3,9 8,9 13,4 13,20 8,15 3,15" fill="currentColor" fillOpacity="0.22" />
			{muted ? (
				<path d="M16 9l5 6M21 9l-5 6" />
			) : (
				<>
					<path d="M16.5 8.5a5 5 0 0 1 0 7" />
					<path d="M19.5 6a8.5 8.5 0 0 1 0 12" />
				</>
			)}
		</SvgBase>
	);
}

