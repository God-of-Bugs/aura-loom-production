'use client';
import {useEffect,useRef} from 'react';

/* Focus trap for dialogs (bag drawer, filter sheet, size guide):
   Tab cycles inside, Esc closes, focus returns to the opener.
   Attach the returned ref to the dialog container. */
export function useFocusTrap(active:boolean,onClose:()=>void){
 const ref=useRef<HTMLElement|null>(null);
 const closeRef=useRef(onClose); closeRef.current=onClose;
 useEffect(()=>{
  if(!active)return;
  const el=ref.current; if(!el)return;
  const opener=document.activeElement as HTMLElement|null;
  const focusables=()=>[...el.querySelectorAll<HTMLElement>(
   'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')]
   .filter(x=>x.offsetParent!==null||x===document.activeElement);
  if(!el.contains(document.activeElement))focusables()[0]?.focus();
  const h=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();closeRef.current();return;}
   if(e.key!=='Tab')return;
   const f=focusables(); if(!f.length)return;
   const first=f[0],last=f[f.length-1];
   if(e.shiftKey&&document.activeElement===first){
    e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){
    e.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',h,true);
  const prevOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  return()=>{document.removeEventListener('keydown',h,true);
   document.body.style.overflow=prevOverflow;
   opener?.focus?.();};
 },[active]);
 return ref;
}
