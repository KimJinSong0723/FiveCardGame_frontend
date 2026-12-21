import { createSlice } from "@reduxjs/toolkit";

export const cardSlice=createSlice({
    name:'card',
    initialState:{
        value:[],
        score:[]
    },
    reducers:{
        initcard:(state,action)=>{
            state.value=action.payload;
        },
        deletecard:(state,action)=>{
           const meen= state.value.indexOf(action.payload);
            state.value.splice(meen,1);
        },
        changescore:(state,action)=>{
            state.score=action.payload;
        }
    }
})
export const {initcard,deletecard,changescore}=cardSlice.actions;
export default cardSlice.reducer;