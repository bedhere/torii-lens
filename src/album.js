import {styles,keys} from './styles.js'
import {topics} from './captions.js'
const $=id=>document.getElementById(id)
const args=new URLSearchParams(location.search)
let index=Math.max(0,keys.indexOf(args.get('style'))),p=Number(args.get('p')==='1'),solo=false
for(const [key,[label]] of Object.entries(topics))$('topic').add(new Option(label,key))
if(Object.hasOwn(topics,args.get("topic")))$("topic").value=args.get("topic")
$("topic").onchange=()=>update()
const cards=styles.map(([key,name,art],i)=>{
  const item=document.createElement('button')
  item.title=art
  item.innerHTML='<img alt=""><span class="no">'+String(i+1).padStart(2,'0')+'</span>'+name
  item.onclick=()=>{index=i;update()}
  $('cards').append(item)
  return item
})
function update(){
  const [key,name,art,first,second]=styles[index]
  $('count').textContent=String(index+1).padStart(2,'0')+' / 10'
  $('art').textContent=art
  $('title').textContent=name
  $('body').textContent=p?second:first
  $('gate').setAttribute('aria-pressed',!p)
  $('fruit').setAttribute('aria-pressed',!!p)
  $('original').src='plates/base'+p+'.webp'
  $('original').alt=p?'原景，粒子橘子和断弧':'原景，星空下的鸟居'
  $('alt').src='plates/'+key+p+'.webp';$('alt').alt=name
  const query='?style='+key+'&p='+p+'&topic='+$('topic').value
  $('try').href='index.html'+query
  $('full').href='index.html'+query+'&full'
  document.querySelector('.live').href='index.html?p='+p
  cards.forEach((item,i)=>{
    item.setAttribute('aria-pressed',i===index)
    item.firstChild.src='plates/'+keys[i]+p+'.webp'
  })
  if(location.protocol!=='file:')history.replaceState(null,'',query)
  compare()
}
function compare(){
  $('stage').classList.toggle('solo',solo)
  $('stage').style.setProperty('--split',(solo?0:$('split').value)+'%')
  $('single').innerHTML=solo?'返回对照 <span>↔</span>':'只看异景 <span>⤢</span>'
  $('compareText').textContent=solo?styles[index][1]+'　/　'+(p?'星云':'鸟居'):'左右拖动，比较同一处景物'
}
$('split').oninput=compare
$('single').onclick=()=>{solo=!solo;compare()}
$('gate').onclick=()=>{p=0;update()}
$('fruit').onclick=()=>{p=1;update()}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(e.target.matches('select'))return
  if(/^[0-9]$/.test(e.key))index=(Number(e.key)+9)%10
  else if(e.key===' '&&!e.target.closest('button,a'))p=1-p
  else if(e.target.id!=='split'&&['ArrowLeft','ArrowRight'].includes(e.key))index=(index+(e.key==='ArrowLeft'?-1:1)+keys.length)%keys.length
  else return
  e.preventDefault()
  update()
})
update()