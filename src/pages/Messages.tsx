import React, { useState, useRef, useEffect } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { format, parseISO } from 'date-fns';

const Messages: React.FC = () => {
  const { data, addMessage, deleteMessage, getMemberById } = useApp();
  const [currentUserId, setCurrentUserId] = useState(data.familyMembers[0]?.id || '');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [data.messages]);

  const handleSend = () => {
    if (!newMessage.trim() || !currentUserId) return;

    addMessage({
      userId: currentUserId,
      text: newMessage.trim()
    });

    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const currentUser = getMemberById(currentUserId);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Family Chat</h1>
        <p className="page-description">Keep in touch with the family</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {/* User Selector */}
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-tertiary)' }}>
          <label className="form-label" style={{ marginBottom: '0.5rem' }}>Chatting as:</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {data.familyMembers.map(member => (
              <button
                key={member.id}
                className={`btn ${currentUserId === member.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.5rem 0.75rem' }}
                onClick={() => setCurrentUserId(member.id)}
              >
                {member.avatar} {member.name}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="chat-container">
          <div className="chat-messages">
            {data.messages.length === 0 ? (
              <div className="empty-state" style={{ margin: 'auto' }}>
                <div className="empty-state-icon">💬</div>
                <div className="empty-state-title">No messages yet</div>
                <p>Start a conversation!</p>
              </div>
            ) : (
              <>
                {data.messages.map(message => {
                  const sender = getMemberById(message.userId);
                  const isCurrentUser = message.userId === currentUserId;

                  return (
                    <div
                      key={message.id}
                      className="chat-message"
                      style={{
                        flexDirection: isCurrentUser ? 'row-reverse' : 'row',
                        alignSelf: isCurrentUser ? 'flex-end' : 'flex-start'
                      }}
                    >
                      <div
                        className="avatar avatar-sm"
                        style={{ background: sender?.color || 'var(--bg-tertiary)' }}
                      >
                        {sender?.avatar || '👤'}
                      </div>
                      <div>
                        <div style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          marginBottom: '0.25rem',
                          textAlign: isCurrentUser ? 'right' : 'left'
                        }}>
                          {sender?.name || 'Unknown'} • {format(parseISO(message.timestamp), 'h:mm a')}
                        </div>
                        <div
                          className="chat-message-content"
                          style={{
                            background: isCurrentUser ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                            color: isCurrentUser ? 'white' : 'var(--text-primary)'
                          }}
                        >
                          {message.text}
                        </div>
                      </div>
                      <button
                        className="btn btn-ghost btn-icon"
                        style={{ opacity: 0.5 }}
                        onClick={() => deleteMessage(message.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <div className="chat-input-container">
            <div
              className="avatar avatar-sm"
              style={{ background: currentUser?.color || 'var(--bg-tertiary)' }}
            >
              {currentUser?.avatar || '👤'}
            </div>
            <input
              type="text"
              className="form-input chat-input"
              placeholder="Type a message..."
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              className="btn btn-primary btn-icon"
              onClick={handleSend}
              disabled={!newMessage.trim()}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
