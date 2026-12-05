import React from 'react';
import {PageId} from '../types.ts';
import {HomeHero} from '../components/HomeHero.tsx';
export function HomePage({onNavigate}:{onNavigate:(page:PageId)=>void}){return <HomeHero onNavigate={onNavigate}/>;}
