import './css/buy.css';
import {useState,useEffect} from 'react';
import {SafetyOutlined} from '@ant-design/icons';
import { getSocket } from './socket';
import { message } from 'antd';
import {jwtDecode} from 'jwt-decode';

const Buy=()=>{
    const socket=getSocket();
    const token=localStorage.getItem('token');
    const server=jwtDecode(token).server;
    const ID=jwtDecode(token).ID;
    const [score,setScore]=useState('');
    const [buycard1,setBuycard1]=useState("");// 화면표시
    const [buycard2,setBuycard2]=useState("");// 화면표시
    const [partner,setPartner]=useState([]);// 화면표시
    const [parner,setParner]=useState('');//전송
    const [check80,setCheck80]=useState('');//80샀을떄 원주검사
    const MyOwn=({partner})=>{
     if(score==100)   return( <div id='cards'>
                {partner.map((one,index)=>(
                       <img src={`./img/${one}.png`} key={index} id={`partnercard${one}`} onClick={()=>{partnerset(one);}} />
            ))}
                </div>
            );
     else if(score==75) return( <div id='cards'>
                {partner.map((one,index)=>(
                   one!="0-1" && one!="0-2" && one!="1-1" && one!="2-1" && one!="2-2" && one!="2-3" && one!="2-4" && <img src={`./img/${one}.png`} key={index} id={`partnercard${one}`} onClick={()=>{partnerset(one);}} />
            ))}
                </div>
            );
    else if(score==80) return( <div id='cards'>
                {partner.map((one,index)=>(
                    one!="0-1" && one!="0-2" && one!="1-1" &&  one!="2-1" && one!="2-2" && one!="2-3" && one!="2-4" &&  <img src={`./img/${one}.png`} key={index} id={`partnercard${one}`} onClick={()=>{partnerset(one);}} />
            ))}
               {check80!=buycard1 && check80 && <img src={`./img/2-${check80}.png`} id={`partnercard2-${check80}`} onClick={()=>{partnerset(`2-${check80}`);}} />}
                </div>
            );
    }
    const changebuycard1=(e)=>{
        if(e==buycard1){
            document.getElementById(`cardtype${buycard1}`).style.background='';
            document.getElementById(`cardtype${buycard1}`).style.borderRadius='';
            setBuycard1("");
        }
        else {
        if(buycard1){
        document.getElementById(`cardtype${buycard1}`).style.background='';
        document.getElementById(`cardtype${buycard1}`).style.borderRadius='';
        }
        document.getElementById(`cardtype${e}`).style.background='rgba(3, 109, 162, 0.581)';
        document.getElementById(`cardtype${e}`).style.borderRadius='3rem';
        if(buycard2){ document.getElementById(`detailcard${buycard2}`).style.background='';
        setBuycard2("");
        }
        setBuycard1(e);
    }
    }
    const changebuycard2=(e)=>{
        if(score=="100"){
         if(buycard2){
        document.getElementById(`detailcard${buycard2}`).style.background='';
         }
        document.getElementById(`detailcard${e}`).style.background='rgba(3, 109, 162, 0.581)';
        setBuycard2(e);
        }
        else {message.warning('수자주는 불가능합니다.');}
    }
    const changepartner=(e)=>{
        setParner("");
        setCheck80(e);
        setPartner([]);
        let buycardcopy=[];
        for(let i=3;i<=13;i++){
            buycardcopy.push(`${i}-${e}`);
        }
        if(e=='1'){
                buycardcopy.push(`2-${e}`);
             buycardcopy.push(`1-${e}`);
        }
        else {buycardcopy.push(`1-${e}`);
         buycardcopy.push(`2-${e}`);
    }
        if(e=='1') {  buycardcopy.push("0-2");
            buycardcopy.push("0-1");
        }
        else if(score=='80' && e!=buycard1){
             buycardcopy.push(`2-${e}`);
        }
        setPartner(buycardcopy);
    }
    const partnerset=(one)=>{
        if(parner) document.getElementById(`partnercard${parner}`).style.border="";
        console.log(one);
        document.getElementById(`partnercard${one}`).style.border="3px solid red";
        setParner(one);
    }
    const SendBuy=()=>{
        let check=(!buycard1 && !buycard2);
        if(check || !parner){
            message.warning('정확히 선택하십시오.');

        }
        else{
        let list=[];
        if(!buycard2){
            if(buycard1!='1') 
                list.push(`${1}-${buycard1}`);

            for(let i=13;i>=3;i--){
            list.push(`${i}-${buycard1}`);
            }
            
        }
        else {
            if(buycard1) list.push(`${buycard2}-${buycard1}`);
            else for(let i=1;i<=4;i++){
                 list.push(`${buycard2}-${i}`); 
            }
        }

        if(score=='100') socket.emit('finishcard_partner100',{maincard:list,partner:parner,server:server});
        else socket.emit('finishcard_partner',{maincard:list,partner:parner,server:server});
        document.getElementById('buy').style.visibility='hidden';
    }
    }
    useEffect(()=>{
        const startcard=(data)=>{
            setScore(data);
            socket.emit('thinking',{ID,server});
            document.getElementById('buy').style.visibility='visible';
        }
        socket.on('startcard_partner',startcard);
        
        return ()=>{
            socket.off('startcard_partner',startcard);
        }
    },[socket,score,ID,server])


    return(<div id='buy'>
                <div id='buymain'>
                <div id='buycard'>
                    <div id='cardtype'>
                        <b>주패</b>
                        <span onClick={()=>changebuycard1('1')} id='cardtype1'><img src="./img/1.png" /></span>
                        <span onClick={()=>changebuycard1('2')} id='cardtype2'><img src="./img/2.png" /></span>
                        <span onClick={()=>changebuycard1('3')} id='cardtype3'><img src="./img/3.png" /></span>
                        <span onClick={()=>changebuycard1('4')} id='cardtype4'><img src="./img/4.png" /></span>
                    </div>
                    <div id='cards'>
                        <span onClick={()=>changebuycard2('2')} id='detailcard2'>2</span>
                        <span onClick={()=>changebuycard2('3')} id='detailcard3'>3</span>
                        <span onClick={()=>changebuycard2('4')} id='detailcard4'>4</span>
                        <span onClick={()=>changebuycard2('5')} id='detailcard5'>5</span>
                        <span onClick={()=>changebuycard2('6')} id='detailcard6'>6</span>
                        <span onClick={()=>changebuycard2('7')} id='detailcard7'>7</span>
                        <span onClick={()=>changebuycard2('8')} id='detailcard8'>8</span>
                        <span onClick={()=>changebuycard2('9')} id='detailcard9'>9</span>
                        <span onClick={()=>changebuycard2('10')} id='detailcard10'>10</span>
                        <span onClick={()=>changebuycard2('11')} id='detailcard11'>J</span>
                        <span onClick={()=>changebuycard2('12')} id='detailcard12'>Q</span>
                        <span onClick={()=>changebuycard2('13')} id='detailcard13'>K</span>
                        {buycard1!=1 && <span onClick={()=>changebuycard2('1')} id='detailcard1'>A</span>}  
                    </div>
                </div>
                <div id='findpartner'>
                     <div id='cardtype'>
                        <b>찾는 사람</b>
                        <span onClick={()=>changepartner('1')}><img src="./img/1.png" /></span>
                        <span onClick={()=>changepartner('2')}><img src="./img/2.png" /></span>
                        <span onClick={()=>changepartner('3')}><img src="./img/3.png" /></span>
                        <span onClick={()=>changepartner('4')}><img src="./img/4.png" /></span>
                    </div>
                    
                 <MyOwn partner={partner} />

                
                </div>
                <div id='buybutton'>
        
                <div id='buybuttonyes' onClick={SendBuy}><SafetyOutlined /> <b>사기</b></div> 
               
                </div>
                </div>
        </div>)
}

export default Buy;