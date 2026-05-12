export const initBedSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected to beds socket: ${socket.id}`)

    // Join the beds room
    socket.join('beds-room')

    // Handle bed update request
    socket.on('bed:requestUpdate', () => {
      io.to('beds-room').emit('bed:updateRequested')
    })

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected from beds socket: ${socket.id}`)
    })
  })
}

// Emit bed update to all clients in beds-room
export const emitBedUpdate = (io, bed) => {
  io.to('beds-room').emit('bed:statusChanged', {
    bed: bed,
    timestamp: new Date()
  })
}
