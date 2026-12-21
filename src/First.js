import "./css/first.css";
import {getSocket} from './socket';
import {useEffect,useState,useRef} from 'react';
import {Input,message,Button} from 'antd';
import {UserAddOutlined} from '@ant-design/icons';
import "@ant-design/v5-patch-for-react-19";
import {useNavigate} from 'react-router-dom';
import {jwtDecode} from 'jwt-decode';

const First =()=>{
    const navigate=useNavigate();
    const first=useRef(null);
    const socket=getSocket();
    const [mylist, setMyList]=useState([]);
    const [login, setLogin]=useState('');
    const [server,setServer]=useState('');
    const token=localStorage.getItem('token');
    useEffect(()=>{
        if(token) {
                socket.emit('back',{server:jwtDecode(token).server,ID:jwtDecode(token).ID});
          localStorage.removeItem('token');
        }
         first.current.style.opacity=1;
    },[socket,token]);
    useEffect(()=>{
        socket.emit('created_list',{});
        const created=(data)=>{
            console.log(data);
            setMyList(data);
        };
        socket.on('created',created);
        const receiveTK=(token)=>{
            localStorage.setItem('token',token);
         };
         socket.on('receiveTK',receiveTK);
         const failloginroom=(data)=>{ 
        if(data.message=="success"){  
        // first.current.style.opacity=0;
        setTimeout(()=>navigate('/ready'),500); 
        message.info('성공적으로 가입하였습니다.');
            }
            else if(data.message=='fail'){
                message.info('관람자방식으로 동작합니다.');
                setTimeout(()=>navigate('/ready'),500); 
            }
            else {
                 message.warning('다른 ID를 리용하여주십시오.');
            }
        };
        socket.on('failloginroom',failloginroom);
        const disconnect=()=>{
               message.info('접속이 끊어졌습니다.잠시 기다려주십시오.');
        }
        socket.on('disconnect', disconnect);
        const creatednewroomres=(data)=>{
                if(data.message=='success') {
                            first.current.style.opacity=0;
                    setTimeout(()=>navigate('/ready'),500);
                }
                else{
                    message.warning('다른 ID를 리용하여주십시오.');
                }
        }
        socket.on('creatednewroomres',creatednewroomres);
         const connect=()=>{
            message.info('접속되였습니다.');
        }
        socket.on('connectevent',connect);
        return ()=>{
             socket.off('connectevent',connect);
            socket.off('creatednewroomres',creatednewroomres);
             socket.off('disconnect', disconnect);
            socket.off('failloginroom',failloginroom);
            socket.off('created',created); 
          socket.off('receiveTK',receiveTK);
 
        }
    },[socket,navigate,token])
    const sendnew=()=>{
        if(!login) {
            message.warning('ID를 입력하십시오.');
            return;
        }
        socket.emit('createnewroom',login);

    }
    const sendlogin=()=>{
        if(!login || !server) {
            message.warning('ID, 가입할 방을 확인하십시오.');
            return;
        }
        socket.emit('loginroom',{server,login});

    }
    const [leftindex,setLeftindex]=useState('');
    const clickaction=(index, name)=>{       
        console.log(leftindex); 
        document.getElementById(`list${leftindex}`).style.backgroundColor="";
        setLeftindex(index);
        document.getElementById(`list${index}`).style.backgroundColor="grey";
        setServer(name);
    }
    return (
        <div id="first" ref={first}>
            <div id='list'>
                <div id='listmain'>
                    {mylist.map((listone,index)=>(
                        listone.ID && <div key={index} id={`list${index}`} className="listdet" onClick={()=>clickaction(index, listone.ID)}>
                            <div id="name">{listone.ID}</div>
                            <div id="user">가입자수: {listone.Users}</div>
                        </div>
                    ))}
                </div> 
            <div id='login'>
                <Input value={login} onChange={(e)=>setLogin(e.target.value)} placeholder="ID" style={{margin:'1rem',width:'50%'}} />
                 <Button onClick={sendnew} icon={<UserAddOutlined />} type="primary" danger='true' style={{marginRight:'1rem'}}>New</Button>
                <Button onClick={sendlogin} icon={<UserAddOutlined />} type="primary">Login</Button>
            </div>
            </div>
        </div>
    );
}

export default First;