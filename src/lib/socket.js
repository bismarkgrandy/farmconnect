import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(userId) {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io('http://localhost:3000', {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.isConnected = true;
      if (userId) {
        this.socket.emit('join', userId);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  joinRoom(userId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join', userId);
    }
  }

  sendMessage(messageData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_message', messageData);
    }
  }

  onReceiveMessage(callback) {
    if (this.socket) {
      this.socket.on('receive_message', callback);
    }
  }

  offReceiveMessage() {
    if (this.socket) {
      this.socket.off('receive_message');
    }
  }

  // Call-related methods
  initiateCall(to, offer) {
    if (this.socket && this.isConnected) {
      this.socket.emit('call:offer', { to, offer, from: this.userId });
    }
  }

  answerCall(to, answer) {
    if (this.socket && this.isConnected) {
      this.socket.emit('call:answer', { to, answer });
    }
  }

  sendIceCandidate(to, candidate) {
    if (this.socket && this.isConnected) {
      this.socket.emit('call:ice-candidate', { to, candidate });
    }
  }

  endCall(to) {
    if (this.socket && this.isConnected) {
      this.socket.emit('call:end', { to });
    }
  }

  onIncomingCall(callback) {
    if (this.socket) {
      this.socket.on('call:incoming', callback);
    }
  }

  onCallAnswered(callback) {
    if (this.socket) {
      this.socket.on('call:answered', callback);
    }
  }

  onIceCandidate(callback) {
    if (this.socket) {
      this.socket.on('call:ice-candidate', callback);
    }
  }

  onCallEnded(callback) {
    if (this.socket) {
      this.socket.on('call:ended', callback);
    }
  }
}

export const socketService = new SocketService();
