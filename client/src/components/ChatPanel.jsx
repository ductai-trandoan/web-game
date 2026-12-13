import React, { useEffect, useRef, useState } from 'react';
import { ChatIcon, SendIcon } from './Icons.jsx';

export function ChatPanel({ messages = [], onSendChat, idPrefix = 'main', alwaysOpen = false }) {
	const [draft, setDraft] = useState('');
	const [collapsed, setCollapsed] = useState(false);
	const [unread, setUnread] = useState(0);
	const listRef = useRef(null);
	const prevCountRef = useRef(messages.length);

	const isCollapsed = alwaysOpen ? false : collapsed;

	useEffect(() => {
		if (messages.length > prevCountRef.current) {
			if (isCollapsed) {
				setUnread((u) => u + (messages.length - prevCountRef.current));
			}
		}
		prevCountRef.current = messages.length;
		if (!isCollapsed && listRef.current) {
			listRef.current.scrollTop = listRef.current.scrollHeight;
		}
	}, [messages.length, isCollapsed]);

	function handleSubmit(e) {
		e.preventDefault();
		const clean = draft.trim();
		if (!clean) return;
		onSendChat(clean);
		setDraft('');
	}

	return (
		<div id={`${idPrefix}ChatPanel`} className={`chat-panel${isCollapsed ? ' is-collapsed' : ''}`}>
			{!alwaysOpen ? (
				<div className="panel-header chat-header">
					<span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
						<ChatIcon size={12} /> Chat Phòng
						{isCollapsed && unread > 0 ? <span className="chat-unread-pill">{unread}</span> : null}
					</span>
					<button
						type="button"
						className="btn-mini"
						aria-expanded={!isCollapsed}
						onClick={() => {
							setCollapsed((prev) => {
								if (prev) setUnread(0);
								return !prev;
							});
						}}
					>
						{isCollapsed ? 'Mở' : 'Thu gọn'}
					</button>
				</div>
			) : null}

			{!isCollapsed ? (
				<>
					<ul ref={listRef} id={`${idPrefix}ChatList`} className="chat-list">
						{messages.length === 0 ? (
							<li className="muted">Chưa có tin nhắn nào.</li>
						) : (
							messages.map((m) => (
								<li key={m.id} className={`chat-msg${m.isSelf ? ' is-self' : ''}${m.isSystem ? ' is-system' : ''}`}>
									<strong className="chat-sender">{m.senderName}:</strong>{' '}
									<span className="chat-text">{m.text}</span>
								</li>
							))
						)}
					</ul>
					<form className="chat-form" onSubmit={handleSubmit}>
						<label htmlFor={`${idPrefix}ChatInput`} className="visually-hidden">
							Nhắn với phòng
						</label>
						<input
							id={`${idPrefix}ChatInput`}
							type="text"
							maxLength={160}
							placeholder="Nhắn hoặc gõ /pause, /resume..."
							value={draft}
							onChange={(e) => setDraft(e.target.value)}
						/>
						<button id={`${idPrefix}BtnSendChat`} className="btn btn-primary chat-send-btn" type="submit" aria-label="Gửi tin nhắn">
							<SendIcon size={12} />
						</button>
					</form>
				</>
			) : null}
		</div>
	);
}
