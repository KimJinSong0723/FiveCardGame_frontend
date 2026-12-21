import "./css/main.css";
import {message, Input} from "antd";
import {jwtDecode} from 'jwt-decode';
import {UserOutlined, SketchOutlined} from "@ant-design/icons";
import {useState, useEffect} from 'react';
import {getSocket} from './socket';
import {useDispatch,useSelector} from 'react-redux';
import {initcard, deletecard, changescore} from "./redux/card";
import Buy from './buy.js';

const Main=()=>{
    const[messageemo,setMessageemo]=useState("");
    const [listmapnew, setListmapnew]=useState(new Map());
    const [listmap,setListmap]=useState(new Map());
    const [passed,setPassed]=useState(1);
    const [users,setUsers]=useState([]);
    const [userlist,setUserlist]=useState({});
    const [cardsortchecknum,setCardsortchecknum]=useState(0);
    const [fivecheck, setFivecheck]=useState(0);
    const [started,setStarted]=useState('0');
    const [scoreforcheck,setScoreforcheck]=useState('');
    const dispatch=useDispatch();
    const [score,setScore]=useState('');
    const [playgold,setPlaygold]=useState(0);
    const token=localStorage.getItem('token');
    const cardlist=useSelector(state=>state.card.value);
    const socket=getSocket();
    const ID=jwtDecode(token).ID;
    const server=jwtDecode(token).server;
    const [belowcard,setBelowcard]=useState(['0-0','0-0','0-0','0-0']);
    const [switchcard,setSwitchcard]=useState('');
    const [switchedcard,setSwitedchcard]=useState('');
    const userscore=useSelector(state=>state.card.score);
    const [emojilist,setEmojilist]=useState(['지루하다','ㅎㅎ','와,계정!!!','편만 믿습니다','편 누구야?!','잘해봅시다']);
    let showemo=0;
    let select='';
    let peers={};
    let localstream;
    const sendMessage=()=>{
        if(messageemo!=""){
            socket.emit('messageemo',{message:messageemo,ID:ID,server:server});
             setMessageemo("");
             document.getElementById('emojiconsole').style.visibility='hidden';
             document.getElementById('emojiconsole').style.opacity='0'; 
             showemo++;
        }
    }
    const sendcard=(card)=>{
        
        if(select==card && started=='1') {
            if(cardsortchecknum!=0){
            if(listmap.get(card)==cardsortchecknum){
                if(passed==1){
            socket.emit('sendcard',{card,ID,server});
            socket.emit('thinking',{ID:ID,server:server});
            // setPassed(0);
                }
            }
        else {
            let check=0;
            for(let i=0;i<cardlist.length;i++){
                if(listmap.get(cardlist[i])==cardsortchecknum){
                    message.warning('불가능합니다');
                    check=1;
                    break;
                }
            }
            if(check==0 && passed==1) {socket.emit('sendcard',{card,ID,server});   socket.emit('thinking',{ID:ID,server:server}); 
            // setPassed(0);
        }
        }
    }
    else if(passed==1){
        //  setPassed(0);
        socket.emit('sendcard',{card,ID,server});
           socket.emit('thinking',{ID:ID,server:server});
    }
    document.getElementById(select).style.bottom="";
        }
        else {
            if(select){
            document.getElementById(select).style.bottom="";
            }
            document.getElementById(card).style.bottom="1rem";
            select=card;
        }
    }
    const belowcardclick=(card)=>{
        setSwitedchcard(card);
    }
    const cardclick=(card)=>{
        if(started=='1') sendcard(card);
        else setSwitchcard(card);
    }
    const switchcards=()=>{
        if(switchcard && switchedcard && started=='0'){
            let cardlistcopy=[];
            for(let i=0;i<10;i++)
                cardlistcopy[i]=cardlist[i];
            let num1=cardlistcopy.indexOf(switchcard);
            cardlistcopy[num1]=switchedcard;
            dispatch(initcard(cardlistcopy));
            let belowcardcopy=[];
              for(let i=0;i<4;i++)
                belowcardcopy[i]=belowcard[i];
            let num2=belowcardcopy.indexOf(switchedcard);
            belowcardcopy.splice(num2,1,switchcard);
            setBelowcard(belowcardcopy);
            setSwitchcard("");
            setSwitedchcard("");
        }
        //see switched cards
        //front-database refresh
    }
    const switchcardsend=()=>{
        socket.emit('startgamereal', server);
    

        setBelowcard(['0-0','0-0','0-0','0-0']);
        document.getElementById('exchangeconsole').style.visibility='hidden';
        //broadcast started
        //console hidden
    }
    const block=()=>{

        socket.emit('blockself',{ID,server});
        setBelowcard(['0-0','0-0','0-0','0-0']);
         document.getElementById('exchangeconsole').style.visibility='hidden';
        //score
        //restart
    }
    const Fivecheckfun=({fivecheck})=>{
        let state=[];
        for(let i=0;i<fivecheck;i++){
            state.push('pink');
        }
        for(let i=0;i<5-fivecheck;i++){
           state.push('red');
        }
        return(
            <div id='fivecheckmain'>
            {state.map((stateone,index)=>(
                <div key={index} style={{width:'10px',height:'10px',borderRadius:'10px',backgroundColor:stateone,marginRight:'2px'}}></div>
            ))}
            </div>
        )
    }
    const showemoji=()=>{
        if(showemo%2==1)
       {document.getElementById('emojiconsole').style.visibility='hidden';document.getElementById('emojiconsole').style.opacity='0';}
    else  {document.getElementById('emojiconsole').style.visibility='visible';
        document.getElementById('emojiconsole').style.opacity='1';
        document.getElementById('messageemo').focus();
    }
    showemo++;
    }
    const sendemoji=(data)=>{
        showemo++;
        socket.emit('emoji',{data:data,server:server,ID:ID});
        document.getElementById('emojiconsole').style.visibility='hidden';
        document.getElementById('emojiconsole').style.opacity='0';
    }
    const clickScore=(e)=>{
     
        if(scoreforcheck){
        if(e-scoreforcheck>0) setScore(e);
        else message.info('불가능합니다.');
        }
        else setScore(e);
    }
    const wishcall=()=>{
        socket.emit('wishcall',{score,server,ID});
        document.getElementById('buyask').style.visibility='hidden';
    }
    const passcall=()=>{
        socket.emit('passcall',{server,ID});
        document.getElementById('buyask').style.visibility='hidden';
    }
    let listsort=new Map();
    let j=1;
    listsort.set(`0${j++}`,`0-1`);
    listsort.set(`0${j++}`,`0-2`);
    listsort.set(`0${j++}`,`1-1`);
    for(let i=1;i<=4;i++)
        listsort.set(`0${j++}`,`2-${i}`);

    for(let k=1;k<=4;k++){
       if(k!=1) { 
        if(j<10) listsort.set(`0${j++}`,`${1}-${k}`);
        else listsort.set(`${j++}`,`${1}-${k}`);
             }
    for(let i=13;i>=3;i--){
        if(j<10) listsort.set(`0${j++}`,`${i}-${k}`);
        else listsort.set(`${j++}`,`${i}-${k}`);
     } 
    }

    useEffect(()=>{
                  const config = {
                iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        };
 

        const cardlistfun=(data)=>{
            
            let sortready=[];
            for(let i=0;i<10;i++){
                sortready.push([...listsort.entries()].find(([k,v])=>v===data[i])?.[0]);
            }
            sortready.sort((a,b)=>{return a-b});
            let realdata=[];
            for(let i=0;i<10;i++){
                realdata.push(listsort.get(sortready[i]));
            }
         
            dispatch(initcard(realdata));
        }
        socket.on('cardlist',cardlistfun);
        const receivefuc=(data)=>{
         
            let num=userlist[data.ID];
            document.getElementById(`usercard${num}`).innerHTML=`<img src="./img/${data.card}.png" />`;
        };
        socket.on('receivecard',receivefuc);
                const failsendcard=(data)=>{
            if(data.message=='success'){
            document.getElementById('usercard5').innerHTML=`<img src="./img/${data.card}.png" />`;
            dispatch(deletecard(data.card));
            document.getElementById(data.card).style.bottom="";
            }
            else if(data.message=='chung'){
                   dispatch(deletecard(data.card));
            document.getElementById(data.card).style.bottom="";
            }
            else  message.warning('It is not your turn.');
        }
        socket.on('failsendcard',failsendcard);
        const start= async ()=>{
      
        localstream=await navigator.mediaDevices.getUserMedia({video:'false',audio:'true'});
        for(let i=0;i<5;i++){
            if(users[i]!=ID){
        const pc=new RTCPeerConnection(config);
        const video=document.createElement('video');
        video.autoPlay='true';
        video.id=users[i];
        document.getElementById('audio').appendChild(video);
        localstream.getTracks('audio').forEach((track)=>{
        peers[users[i]].addTrack(track, localstream);
        })
        peers[users[i]].onicecandidate(({candidate})=>{
            if(candidate) socket.emit('candidate',{ID:ID, candidate:candidate,server:server});
        })
        peers[users[i]].ontrack =( ({ streams }) => {
        document.getElementById(peers[users[i]]).srcObject = streams[0];
        })
        const offer=await peers[users[i]].createOffer();
        await peers[users[i]].setLocalDescription(offer,(err)=>{
            console.log(err);
        })
        socket.emit('offer',{ID:ID,offer:offer.sdp,server:server});
         peers[users[i]]=pc;
        }
        }

        }

        const userlistfuc=(data)=>{
            dispatch(changescore(data));
            let mine=5;
            let users=[];
            let newemoji=[...emojilist];
            for(let i=0; i<5;i++){
                if(data[i].ID==ID) {mine=i; users[i]=data[i].ID;}
                else {users[i]=data[i].ID;
                    newemoji.push(`빨리 합시다, ${data[i].ID}동지!`);
                }
            }
            setEmojilist(newemoji);
            setUsers(users);
            let list={};

            for(let i=1;i<=5;i++){
                if(mine!=5){
            list[data[(mine+5-i)%5].ID]=i;
            document.getElementById(`user${i}`).innerHTML=data[(mine+5-i)%5].ID;
                }
                else {
                       list[data[i-1].ID]=i;
                    document.getElementById(`user${i}`).innerHTML=data[i-1].ID;
                }
            }
            
            setUserlist(list);

        };
        
        socket.on('userlist',userlistfuc);
        

        const startcall=(data)=>{
            
        if(!data){
                document.getElementById('buyask').style.visibility='visible';
                socket.emit('thinking',{ID,server});
        }
            else {
          
                setScoreforcheck(data);
                setScore(data);
                let buyedscore=data;
                while(buyedscore>=75){
                    document.getElementById(`score${buyedscore}`).style.color="black";
                    document.getElementById(`score${buyedscore}`).style.opacity="0.5";
                    buyedscore-=5;
                }
                document.getElementById('buyask').style.visibility='visible';
                socket.emit('thinking',{ID,server});
            }
        }
        socket.on('startcall',startcall);

        const calledyes=(data)=>{
            let id=data.ID;
            document.getElementById(`alert${userlist[id]}`).innerHTML=data.score;
            setTimeout(()=>document.getElementById(`alert${userlist[id]}`).innerHTML="",2000);
        }
        socket.on('calledyes',calledyes);
        const calledno=(data)=>{
           
             document.getElementById(`alert${userlist[data]}`).innerHTML="통과";
            setTimeout(()=>document.getElementById(`alert${userlist[data]}`).innerHTML="",2000);
        }
        socket.on('calledno',calledno);
        const belowsend=(data)=>{
            setBelowcard(data);
            document.getElementById('exchangeconsole').style.visibility='visible';
            socket.emit('thinking',{ID,server});

        }
        socket.on('belowsend',belowsend);
        const calledcard_partner=(data)=>{
             
            if(data.maincard.length!=1) {
                if(data.maincard.length==3){
                    document.getElementById('_card').innerHTML="A"; 
                }
                else if(data.maincard.length==4){
                    let find=data.maincard[0].slice(0,data.maincard[0].indexOf('-'));
                    if(find==11) find='j';
                    else if(find==12) find='Q';
                    else if(find==13) find='K';
                    else if(find==1) find='A';
                    document.getElementById('_card').innerHTML=find; 
                }
                else document.getElementById('_card').innerHTML=`<img src="./img/${data.maincard[0].slice(-1)}.png" />`;           
            }
            else document.getElementById('_card').innerHTML=`<img src="./img/${data.maincard[0]}.png" />`;
            document.getElementById('_score').innerHTML=data.score;
            document.getElementById('partner').innerHTML=`<img src="./img/${data.partner}.png" />`;
        }
        socket.on('calledcard_partner',calledcard_partner);
        const startgamereal=()=>{
            const main=()=>{
              let sortready=[];
            for(let i=0;i<10;i++){
                sortready.push(listmapnew.get(cardlist[i]));
            }
            sortready.sort((a,b)=>{return a-b});
            let realdata=[];
            for(let i=0;i<10;i++){
                realdata.push([...listmapnew.entries()].find(([k,v])=>v===sortready[i])?.[0]);
            }
            dispatch(initcard(realdata));
        }
            setTimeout(main,1500);
            setStarted('1');
        }
        socket.on('startgamereal',startgamereal);
        const blockself=(data)=>{
             setStarted(0);
             document.getElementById('_card').innerHTML="";
              document.getElementById('_score').innerHTML="";
              document.getElementById('partner').innerHTML="";
                for(let i=1;i<=5;i++){
                 document.getElementById(`icon${i}`).style.border="";
            }
            for(let i=75;i<=100;i+=5){
                    document.getElementById(`score${i}`).style.color="";
                    document.getElementById(`score${i}`).style.opacity="";
            }
              setScoreforcheck(0);
            document.getElementById('blockconsole').style.visibility='visible';
            setTimeout(()=>document.getElementById('blockconsole').style.visibility='hidden',2000);
            document.getElementById(`block${userlist[data.ID]}`).innerHTML=`-${data.score}`;
            setTimeout(()=>document.getElementById(`block${userlist[data.ID]}`).innerHTML="",2000);
            dispatch(changescore(data.list));
        };
        socket.on('blockself',blockself);
        const doubleblock=(data)=>{
             setStarted(0);
             document.getElementById('_card').innerHTML="";
              document.getElementById('_score').innerHTML="";
              document.getElementById('partner').innerHTML="";
                for(let i=1;i<=5;i++){
                 document.getElementById(`icon${i}`).style.border="";
            }
            for(let i=75;i<=100;i+=5){
                    document.getElementById(`score${i}`).style.color="";
                    document.getElementById(`score${i}`).style.opacity="";
            }
      
              setScoreforcheck(0);
              document.getElementById('blockconsole').style.visibility='visible';
            setTimeout(()=>document.getElementById('blockconsole').style.visibility='hidden',2000);
           for(let i=0;i<data.blocked.length;i++){
            document.getElementById(`block${userlist[data.blocked[i]]}`).innerHTML="-50";
            setTimeout(()=>document.getElementById(`block${userlist[data.blocked[i]]}`).innerHTML="",2000);
            dispatch(changescore(data.list));
           } 
        }
        socket.on('block',doubleblock);
        const passone=(data)=>{
          
              setScoreforcheck(0);
            setCardsortchecknum(0);
            if(data.score!=0){
                setPlaygold(data.score);
            }
            for(let i=1;i<=5;i++){
                   setTimeout(()=> document.getElementById(`usercard${i}`).innerHTML="<img src='./img/0-0.png' />",2000);
                }
            setPassed(1);
        }
        socket.on('passone',passone);
        const cardsortnew=(data)=>{
            document.getElementById('cardmine').style.opacity='0';
            setTimeout(()=>document.getElementById('cardmine').style.opacity='1',1500);
             let listforfront=new Map();
            let listsortaftercall=new Map();
    if(data.length==1){
    listforfront.set(`0-1`,1);
    listforfront.set(`0-2`,1);
    listforfront.set(`1-1`,1);

    for(let i=1;i<=4;i++){
        listforfront.set(`2-${i}`,1);
    }
       listforfront.set(data[0],1);
      for(let k=1;k<=4;k++){
       if(k!=1 && data[0]!=`${1}-${k}`) {
        listforfront.set(`${1}-${k}`,k+1);
       }
    for(let i=13;i>=3;i--){
        if(data[0]!=`${i}-${k}`)
        listforfront.set(`${i}-${k}`,k+1);//8-18,19-30,31-42,43-54
     }   
    }
    

    let jreverse=1;
    listsortaftercall.set(`0-1`,jreverse++);
    listsortaftercall.set(`0-2`,jreverse++);
    listsortaftercall.set(`1-1`,jreverse++);
    for(let i=1;i<=4;i++){
         listsortaftercall.set(`2-${i}`,jreverse++);
    }
    listsortaftercall.set(data[0],jreverse++);
      for(let k=1;k<=4;k++){
       if(k!=1 && data[0]!=`${1}-${k}`) {
        listsortaftercall.set(`${1}-${k}`,jreverse++);
       }
    for(let i=13;i>=3;i--){
       if(data[0]!=`${i}-${k}`) listsortaftercall.set(`${i}-${k}`,jreverse++);
     }   
        }
        }
    else if(data.length==3){
    listforfront.set(`0-1`,1);
    listforfront.set(`0-2`,1);
    listforfront.set(`1-1`,1);

    for(let i=1;i<=4;i++){
        listforfront.set(`2-${i}`,1);
    }
         for(let i=0;i<3;i++){
        listforfront.set(data[i],1);
    }
      for(let k=1;k<=4;k++){

    for(let i=13;i>=3;i--){
       listforfront.set(`${i}-${k}`,k+1);//8-18,19-30,31-42,43-54
    }
}

           let jreverse=1;
    listsortaftercall.set(`0-1`,jreverse++);
    listsortaftercall.set(`0-2`,jreverse++);
    listsortaftercall.set(`1-1`,jreverse++);
    for(let i=1;i<=4;i++){
         listsortaftercall.set(`2-${i}`,jreverse++);
    }
   
    for(let i=0;i<3;i++){
        listsortaftercall.set(data[i],jreverse++);
    }
    
      for(let k=1;k<=4;k++){

    for(let i=13;i>=3;i--){
        listsortaftercall.set(`${i}-${k}`,jreverse++);
     }   
        }
    }
    else if(data.length==4){

    listforfront.set(`0-1`,1);
    listforfront.set(`0-2`,1);
    listforfront.set(`1-1`,1);

    for(let i=1;i<=4;i++){
        listforfront.set(`2-${i}`,1);
    }
         for(let i=0;i<4;i++){
        listforfront.set(data[i],1);
    }
       for(let k=1;k<=4;k++){
       if(k!=1 && data.indexOf(`1-${k}`)<0) {
        listforfront.set(`${1}-${k}`,k+1);
       }
    for(let i=13;i>=3;i--){
        if(data.indexOf(`${i}-${k}`)<0)
listforfront.set(`${i}-${k}`,k+1);//8-18,19-30,31-42,43-54
     }   
    }


   let jreverse=1;
    listsortaftercall.set(`0-1`,jreverse++);
    listsortaftercall.set(`0-2`,jreverse++);
    listsortaftercall.set(`1-1`,jreverse++);
    for(let i=1;i<=4;i++){
         listsortaftercall.set(`2-${i}`,jreverse++);
    }
       for(let i=0;i<4;i++){
        if(data[i][0]==2) break;
        else listsortaftercall.set(data[i],jreverse++);
    }
      for(let k=1;k<=4;k++){
       if(k!=1) {
        listsortaftercall.set(`${1}-${k}`,jreverse++);
       }
    for(let i=13;i>=3;i--){
       if(data[0][0]!=i) listsortaftercall.set(`${i}-${k}`,jreverse++);
     }   
        }
    }
    else if(data.length==11){

    listforfront.set(`0-1`,1);
    listforfront.set(`0-2`,1);
    listforfront.set(`1-1`,1);
     for(let i=1;i<=4;i++){
         listforfront.set(`2-${i}`,1);
    }
    for(let i=13;i>=3;i--){
       listforfront.set(`${i}-${1}`,1);
     }   
      for(let k=2;k<=4;k++){
        for(let i=13;i>=3;i--){
        listforfront.set(`${i}-${k}`,k+1);
     }   
     listforfront.set(`1-${k}`,k+1);
        }

            let jreverse=1;
    listsortaftercall.set(`0-1`,jreverse++);
    listsortaftercall.set(`0-2`,jreverse++);
    listsortaftercall.set(`1-1`,jreverse++);
    listsortaftercall.set(`2-1`,jreverse++);
    for(let i=2;i<=4;i++){
         listsortaftercall.set(`2-${i}`,jreverse++);
    }
      for(let k=1;k<=4;k++){
       if(k!=1) {
        listsortaftercall.set(`${1}-${k}`,jreverse++);
       }
    for(let i=13;i>=3;i--){
      listsortaftercall.set(`${i}-${k}`,jreverse++);
     }   
        }
    }
    else if(data.length==12){
        
 listforfront.set(`0-1`,1);
    listforfront.set(`0-2`,1);
    listforfront.set(`1-1`,1);
    for(let i=1;i<=4;i++){
         listforfront.set(`2-${i}`,1);
    }
    let num1=data[0][data[0].length-1];
     if(num1!=1) listforfront.set(`${1}-${num1}`,1);
    for(let i=13;i>=3;i--){
        listforfront.set(`${i}-${num1}`,1);
     }   
      for(let k=1;k<=4;k++){
        if(k!=num1){
        if(k!=1) listforfront.set(`${1}-${k}`,k+1);
    for(let i=13;i>=3;i--){
       listforfront.set(`${i}-${k}`,k+1);
     }   }
        }

        let jreverse=1;
    listsortaftercall.set(`0-1`,jreverse++);
    listsortaftercall.set(`0-2`,jreverse++);
    listsortaftercall.set(`1-1`,jreverse++);
    listsortaftercall.set(`2-${num1}`,jreverse++);
    for(let i=1;i<=4;i++){
         if(i!=num1) listsortaftercall.set(`2-${i}`,jreverse++);
    }
    let num=data[0][data[0].length-1];
    listsortaftercall.set(`${1}-${num}`,jreverse++);
    for(let i=13;i>=3;i--){
       listsortaftercall.set(`${i}-${num}`,jreverse++);
     }   
      for(let k=1;k<=4;k++){
        if(k!=num){
       if(k!=1) listsortaftercall.set(`${1}-${k}`,jreverse++);
    for(let i=13;i>=3;i--){
       listsortaftercall.set(`${i}-${k}`,jreverse++);
     }   }
        }
    }
    setListmapnew(listsortaftercall);
    setListmap(listforfront);

        }
        socket.on('cardsortnew',cardsortnew);
        const partnershow=(data)=>{
            document.getElementById(`icon${userlist[data.ID]}`).style.border="2px solid aqua";
        }
        socket.on('partnershow',partnershow);
        const firstcard=(data)=>{
            setCardsortchecknum(data);
        }
        socket.on('firstcard',firstcard);
        const finishone=(data)=>{
            setStarted(0);
            for(let i=1;i<=5;i++){
                 document.getElementById(`icon${i}`).style.border="";
            }
             for(let i=75;i<=100;i+=5){
               
                    document.getElementById(`score${i}`).style.color="";
                    document.getElementById(`score${i}`).style.opacity="";
            }
              setScoreforcheck(0);
            setCardsortchecknum(0);
              document.getElementById('blockconsole').style.visibility='visible';
              document.getElementById('_card').innerHTML="";
              document.getElementById('_score').innerHTML="";
              document.getElementById('partner').innerHTML="";
            setTimeout(()=>document.getElementById('blockconsole').style.visibility='hidden',2000);
            setPlaygold(0);
           for(let i=0;i<data[server].length;i++){
            document.getElementById(`block${userlist[data[server][i].ID]}`).innerHTML=`${data[server][i].score}`;
            setTimeout(()=> document.getElementById(`block${userlist[data[server][i].ID]}`).innerHTML="",2000);
            dispatch(changescore(data[server]));
           } 
        }
        socket.on('finishone',finishone);
        const fivechange=(data)=>{
            setFivecheck(data%5);
        }
        socket.on('fivechange',fivechange);
        const fivedecision=(data)=>{
            document.getElementById('blockconsole').style.visibility='visible';
            setTimeout(()=>document.getElementById('blockconsole').style.visibility='hidden',2000);
           for(let i=0;i<data.list.length;i++){
            document.getElementById(`block${userlist[data.list[i]]}`).innerHTML="-50";
            setTimeout(()=> document.getElementById(`block${userlist[data.list[i]]}`).innerHTML="", 2000);
            dispatch(changescore(data.score));
        }
           }
        socket.on('fivedecision',fivedecision);
        const belowsend_100=(data)=>{
            setBelowcard(data);
            document.getElementById('exchangeconsole').style.visibility='visible';
        }
        socket.on('belowsend100',belowsend_100);
        const emoji=(data)=>{
            message.info(`${data.ID}동지 : ${emojilist[data.data]}`);
        }
        socket.on('emoji',emoji);
        const chungshow=(data)=>{
            console.log('chungshow');
            console.log(data);
            for(let i=0;i<data.length;i++){
                document.getElementById(`usercard${userlist[data[i].ID]}`).innerHTML=`<img src='./img/${data[i].card}.png' />`;
            }
        }
        socket.on('chungshow',chungshow);
        const event=(data)=>{
            if(data=='chung'){
                document.getElementById('eventconsole').style.visibility='visible';
                setTimeout(()=>document.getElementById('eventconsole').style.visibility='hidden',2000);
                document.getElementById('eventconsolemain').innerHTML="창";
            }
            else if(data=='doublechung'){
                  document.getElementById('eventconsole').style.visibility='visible';
                setTimeout(()=>document.getElementById('eventconsole').style.visibility='hidden',2000);
                document.getElementById('eventconsolemain').innerHTML="덧창";
            }
            else if(data=='100'){
                  document.getElementById('eventconsole').style.visibility='visible';
                setTimeout(()=>document.getElementById('eventconsole').style.visibility='hidden',2000);
                document.getElementById('eventconsolemain').innerHTML="100";
            }
            else if(data='maincard'){
                  document.getElementById('eventconsole').style.visibility='visible';
                setTimeout(()=>document.getElementById('eventconsole').style.visibility='hidden',2000);
                document.getElementById('eventconsolemain').innerHTML="주패";
            }
        }
        socket.on('event',event);
        const disconnect=()=>{
            message.info('접속이 끊어졌습니다.잠시 기다려주십시오.');
        }
        const connect=()=>{
        
            message.info('접속되였습니다.');
        }
        socket.on('connectevent',connect);
        socket.on('disconnect',disconnect);
        const thinking=(data)=>{
            for(let i=1;i<=5;i++){
               if(document.getElementById(`alert${i}`).innerHTML=='대기중...') document.getElementById(`alert${i}`).innerHTML="";
            }
              document.getElementById(`alert${userlist[data.ID]}`).innerHTML="대기중...";
        }
        socket.on('thinking',thinking);
        const buyedusershow=(data)=>{
            document.getElementById(`icon${userlist[data]}`).style.border="2px solid red";
        }
        socket.on('buyedusershow',buyedusershow);
        const offer=async (data)=>{
            const pc=peers[data.ID];
            pc.setRemoteDescription(new RTCSessionDescription({type:'offer', sdp:data.offer}));
            const answer=await pc.createdAnswer();
            pc.setLocalDescription(answer);
            socket.emit('answer',{ID:ID,answer:answer.sdp,server:server});
        }
        const answer=async (data)=>{
              const pc=peers[data.ID];
            pc.setRemoteDescription(new RTCSessionDescription({type:'answer', sdp:data.answer}));
        }
        const candidate=async (data)=>{
              const pc=peers[data.ID];
            pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
        socket.on('offer',offer);
        socket.on('answer',answer);
        socket.on('candidate',candidate);
        const messageemo=(data)=>{
            message.info(`${data.ID}동지 : ${data.message}`);
        }
        socket.on('messageemo',messageemo);
        const sort_100=()=>{
            message.info('주패정렬중입니다. 잠시만 기다려주십시오.');
        }
        socket.on('100sort',sort_100);
        return ()=>{
            socket.off('100sort',sort_100);
            socket.off('messageemo',messageemo);
            socket.off('offer',offer);
            socket.off('answer',answer);
            socket.off('candidate',candidate);
            socket.off('buyedusershow',buyedusershow);
            socket.off('thinking',thinking);
            socket.off('connectevent',connect);
            socket.off('disconnect',disconnect);
            socket.off('event',event);
            socket.off('chungshow',chungshow);
            socket.off('emoji',emoji);
            socket.off('belowsend100', belowsend_100);
            socket.off('fivedecision',fivedecision);
            socket.off('fivechange',fivechange);
            socket.off('finishone',finishone);
            socket.off('firstcard',firstcard);
            socket.off('partnershow',partnershow);
            socket.off('cardsortnew',cardsortnew);
            socket.off('cardlist',cardlistfun);
            socket.off('receivecard',receivefuc);
            socket.off('userlist',userlistfuc);
            socket.off('failsendcard',failsendcard);
            socket.off('startcall',startcall);
            socket.off('calledyes',calledyes);
            socket.off('passone',passone);
            socket.off('calledno',calledno);
            socket.off('belowsend',belowsend);
            socket.off('calledcard_partner',calledcard_partner);
            socket.off('startgamereal',startgamereal);
            socket.off('blockself',blockself);
            socket.off('block',doubleblock);
            for(let i=0;i<5;i++){
                if(users[i]!=ID && peers[users[i]]){
                    peers[users[i]].close();
                }
            }
            document.getElementById('audio').innerHTML="";
            if(localstream) localstream.getTracks().forEach(track => track.stop());
        }
    },[socket,userlist,userscore,dispatch,cardsortchecknum,listmap,users,peers,localstream,listmapnew,passed,emojilist]);

    return (
        <div id="main">
        <div id='mainplayline1'>
            <div id="icon2" className='icon'><div id='emoji2'><UserOutlined /></div><div id="user2" ></div><div id="alert2" ></div></div>
            <div id="icon3" className='icon'><div id='emoji3'><UserOutlined /></div><div id="user3" ></div><div id="alert3" ></div></div>
        </div>
        <div id='mainplayline2'>
            <div id="icon1" className='icon'><div id='emoji1'><UserOutlined /></div><div id="user1" ></div><div id="alert1" ></div></div>
            <div className="playboard">
                 <div id='playboardline1'>
                    <div id="usercard2" className='icon'> <img src="./img/0-0.png" /></div>
                    <div id="usercard3" className='icon'> <img src="./img/0-0.png" /></div>
                </div>
                <div id='playboardline2'>
                            <div id="usercard1" className='icon'> <img src="./img/0-0.png" /></div>
                            <div style={{width:'80%'}} id='main4'>
                                {belowcard.map((card,index)=>(
                                    <span id={`below${index+1}`} key={index} onClick={()=>belowcardclick(card)}><img src={`./img/${card}.png`} /></span>
                                ))}
                            </div>
                             <div id="usercard4" className='icon'> <img src="./img/0-0.png" /></div>
                </div>
                <div id='playboardline3'>
                            <div  className='icon' id="usercard5"> <img src="./img/0-0.png" /></div>
                </div>
            </div>
            <div id="icon4" className='icon'><div id='emoji4'><UserOutlined /></div><div id="user4" ></div><div id="alert4" ></div></div>
        </div>
         <div id='mainplay'>
            <div id="icon5" className='icon'><div id='emoji5' onClick={showemoji}><UserOutlined /></div><div id="user5" ></div><div id="alert5" ></div></div>
            <div id="cardmine">
                {cardlist.map((card,index)=>(
                         <img key={index} alt={`card${index}`} src={`./img/${card}.png`} id={card} onClick={()=>cardclick(card)} />
                ))}
            </div>
        </div>
        <div id='buyask'>
                <div id='buyaskmain'>
                    <div id='selectbuy'>
                        <span className='buyscore' onClick={()=>clickScore('75')} id="score75">75</span>
                        <span className='buyscore' onClick={()=>clickScore('80')} id="score80">80</span>
                        <span className='buyscore' onClick={()=>clickScore('85')} id="score85">85</span>
                        <span className='buyscore' onClick={()=>clickScore('90')} id="score90">90</span>
                        <span className='buyscore' onClick={()=>clickScore('95')} id="score95">95</span>
                        <span className='buyscore' onClick={()=>clickScore('100')} id="score100">100</span>
                    </div>
                    <div id='selected'>
                       <div id='yes' onClick={wishcall}>Buy</div> 
                       <div id='no' onClick={passcall}>No</div> 
                    </div>
                </div>
        </div>
      <Buy />
      <div id='console'>
        <div id='maincard'>
            <div id='_card'></div>
            <div id='_score'></div>
        </div>
        <div id='partner'></div>
      </div>
      <div id='exchangeconsole'>
         <div id='exchangeconsolemain'>
                <div id='exchange' className='exchangebutton' onClick={switchcards}>교체</div>
                <div id='exchangeend' className='exchangebutton' onClick={switchcardsend}>교체끝내기</div>
                <div id='block' className='exchangebutton' onClick={block}>자폭</div>
         </div>
      </div>
      <div id='blockconsole'>
        <div id='blockconsolemain'>
            <div id='blockconsole1'>
                <div id='block2'></div>
                <div id='block3'></div>
            </div>
             <div id='blockconsole2'>
                <div id='block1'></div>
                <div id='blank'></div>
                <div id='block4'></div>
             </div>
              <div id='blockconsole3'>
                <div style={{float:'left'}}>
                <div id='block5'></div>
                </div>
              </div>
              </div>
      </div>
      <div id='odd'>
        <div id='oddmain'>
          <div id='fivecheck'>
        <Fivecheckfun fivecheck={fivecheck} />
        </div>
      <div id='score'>
        <div id='scoremain'><SketchOutlined style={{marginRight:'0.3rem'}}/>{playgold}</div>
        </div>
   
     
      </div>
      </div>
      <div id='scoreconsole'>
                {userscore.map((score,index)=>(
                    <div key={index}><UserOutlined /> {score.ID} : {score.score}</div>
                ))}
      </div>
          <Input onChange={(e)=>setMessageemo(e.target.value)} value={messageemo} onKeyDown={(e)=>{if(e.key=='Enter') {sendMessage();}}} style={{borderRadius:'5rem',marginTop:'0.5rem'}} id='messageemo'></Input>
       <div id='emojiconsole'>
        <div id='emojiconsolemain'>
               
            {emojilist.map((emojione,index)=>(
                <div id={index} onClick={()=>sendemoji(index)}>{emojione}</div>
            ))}
            </div>
        </div>
        <div id='eventconsole'>
            <div id='eventconsolemain'>
            123
            </div>
        </div>
           <div id='audio'>
        </div>
        </div>
     
       
    );
}

export default Main;