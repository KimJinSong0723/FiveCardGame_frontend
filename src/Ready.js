import "./css/ready.css"
import {useRef,useEffect,useState} from 'react';
import { useNavigate } from "react-router-dom";
import {getSocket} from './socket';
import {jwtDecode} from 'jwt-decode';
import {message} from 'antd';
import { UserOutlined,BackwardFilled} from "@ant-design/icons";

const Ready=()=>{
    const [users,setUsers]=useState([]);
    const socket=getSocket();
    const navigate=useNavigate();
    const token = localStorage.getItem('token');
    const read=useRef(null);
    const [ID,setID]=useState('');
    const [server,setServer]=useState('');
    useEffect(()=>{
        if(!token){
            navigate('/');
        }
        if(token){
        setID(jwtDecode(token).ID);
        setServer(jwtDecode(token).server)
        }
        socket.emit('roomusersreq',server);
        const roomusers=(data)=>{
            setUsers(data);
        };
        socket.on('loginnewuser',(data)=>{
            setUsers(data);
        })
        socket.on('roomusers',roomusers);
        const startgame=()=>{
            navigate('/main');
        };
        const failstartgame=(data)=>{
            message.warning(data.message);
        };
        socket.on('failstartgame',failstartgame);
        socket.on('startgame',startgame);
        if(ID) {
                    read.current.style.opacity=1;
        setTimeout(()=>{
            if(document.getElementById(ID)){
            document.getElementById(ID).style.cursor='pointer';
                    document.getElementById(ID).style.background='aqua';
            }
        },500);

    }
    

        const serverexit=(data)=>{
            if(data==server){
                message.warning('주콤퓨터가 탈퇴하였습니다');
                navigate('/');
            }
        }
        socket.on('serverexit',serverexit);
              const disconnect=()=>{
               message.info('접속이 끊어졌습니다.잠시 기다려주십시오.');
        }
        socket.on('disconnect', disconnect);
         const connect=()=>{
            message.info('접속되였습니다.');
        }
        socket.on('connectevent',connect);
        const viewernew=(data)=>{
            message.info(`${data}동지가 관람자로 들어왔습니다.`);
        }
        socket.on('viewernew',viewernew);
        return ()=>{
            socket.off('viewernew',viewernew);
        socket.off('connectevent',connect);
        socket.off('disconnect',disconnect);
        socket.off('serverexit',serverexit);
        socket.off('roomusers',roomusers);
        socket.off('failstartgame',failstartgame);
        socket.off('startgame',startgame);
        }
    },[token,socket,server,ID,navigate]);
    const Checked=({varial})=>{
        if(varial==0) {
            return(<div>Not ready</div>);
        }
        else return(<div>Ready</div>);
    }
    const clickcheck=(e)=>{
        if(e==ID){
            socket.emit('checkclick',{server, ID});
        
        }

    }
    const startgame=()=>{
        socket.emit('startgame',(server));
    }
    const back=()=>{
        socket.emit('back',{server,ID});
        localStorage.removeItem('token');
        navigate('/');
    }
    return (
    <div id="ready" ref={read}>
        <div id='back' onClick={back}><BackwardFilled />BACK</div>
        <div id='list'>
        <div id="mainready">
        {users && users.map((user,index)=>(
        user.checked!='3' && <div key={index} className='listone'><UserOutlined style={{float:'left'}} />{user.ID}<div id={user.ID} className='check' onClick={()=>clickcheck(user.ID)}><Checked varial={user.checked} /></div></div>
        ))}
          {server==ID && <div id='button' onClick={startgame}>Start</div>}
        </div>
      
        </div>
    </div>)
}

export default Ready;