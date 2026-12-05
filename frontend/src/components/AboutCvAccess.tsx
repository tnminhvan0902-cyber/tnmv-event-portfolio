import React,{useEffect,useState} from 'react';
import {CV_DOCUMENT_URL,probeCvDocument} from './cvDocument.ts';
export function AboutCvAccess(){
 const [ready,setReady]=useState(false);
 useEffect(()=>{const controller=new AbortController();let active=true;probeCvDocument(fetch,controller.signal).then(valid=>{if(active)setReady(valid);});return()=>{active=false;controller.abort();};},[]);
 return <div className="about-cv-access">{ready&&<a className="about-cv-pill" href={CV_DOCUMENT_URL} target="_blank" rel="noopener noreferrer">View CV ↗</a>}</div>;
}
