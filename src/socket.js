import io from 'socket.io-client';
let socket;

const connect=()=>{
    if(socket && socket.connected) return;
    
    socket=io('https://localhost:5000',{
                transports: ['websocket'],
                withCredentials: true 
              });

    socket.on('disconnect',()=>{
        socket=null;
    })
}

connect();
export const getSocket=()=>socket;