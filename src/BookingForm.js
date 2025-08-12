import React, {useState,useEffect} from 'react';
export default function BookingForm(){
  const [values,setValues]=useState({name:'',email:'',date:'',time:'',guests:'2',seating:'indoor'});
  const [errors,setErrors]=useState({});
  const [submitted,setSubmitted]=useState(false);
  const containerStyle={display:'flex',flexDirection:'column',gap:12,maxWidth:720}
  const gridStyle={display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}
  const inputStyle={padding:'10px 12px',borderRadius:8,border:'1px solid #dcdcdc',fontSize:14}
  const labelStyle={display:'block',fontSize:13,marginBottom:6}
  const buttonStyle={padding:'12px 16px',borderRadius:8,border:'none',backgroundColor:'#f4ce14',fontWeight:700,cursor:'pointer'}
  const errorStyle={color:'#c53030',fontSize:13,marginTop:6}
  const successStyle={background:'#e6ffed',border:'1px solid #b7f0c6',padding:12,borderRadius:8, color:'#2f855a',fontSize:13}
  useEffect(()=>{
    const handleResize=()=>{
      const root=document.documentElement;
      if(window.innerWidth<600){
        root.style.fontSize='14px';
      }else{
        root.style.fontSize='16px';
      }
    }
    handleResize();
    window.addEventListener('resize',handleResize);
    return ()=>window.removeEventListener('resize',handleResize);
  },[])
  function validate(vals){
    const e={};
    if(!vals.name.trim())e.name='Nama wajib diisi';
    if(!vals.email.trim())e.email='Email wajib diisi';
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email))e.email='Email tidak valid';
    if(!vals.date) e.date='Tanggal wajib diisi';
    if(!vals.time) e.time='Waktu wajib diisi';
    const guestsNum=Number(vals.guests);
    if(!guestsNum||guestsNum<1||guestsNum>20) e.guests='Jumlah tamu 1-20';
    return e;
  }
  function handleChange(e){
    const {name,value}=e.target;
    setValues(v=>({...v,[name]:value}));
    setErrors(err=>({...err,[name]:undefined}));
  }
  function handleSubmit(e){
    e.preventDefault();
    const v=values;
    const eObj=validate(v);
    setErrors(eObj);
    if(Object.keys(eObj).length===0){
      setSubmitted(true);
    }
  }
  return (
    <form onSubmit={handleSubmit} style={containerStyle} aria-labelledby="booking-heading">
      <h2 id="booking-heading" style={{margin:0,fontSize:18}}>Form Pemesanan Meja</h2>
      {submitted&&(
        <div role="status" aria-live="polite" style={successStyle}>
          Reservasi berhasil. Terima kasih.
        </div>
      )}
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="name">Nama</label>
          <input id="name" name="name" value={values.name} onChange={handleChange} style={inputStyle} aria-invalid={errors.name?true:false} aria-describedby={errors.name? 'err-name' : undefined} />
          {errors.name&&<div id="err-name" style={errorStyle}>{errors.name}</div>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="email">Email</label>
          <input id="email" name="email" value={values.email} onChange={handleChange} style={inputStyle} aria-invalid={errors.email?true:false} aria-describedby={errors.email? 'err-email' : undefined} />
          {errors.email&&<div id="err-email" style={errorStyle}>{errors.email}</div>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="date">Tanggal</label>
          <input id="date" name="date" type="date" value={values.date} onChange={handleChange} style={inputStyle} aria-invalid={errors.date?true:false} aria-describedby={errors.date? 'err-date' : undefined} />
          {errors.date&&<div id="err-date" style={errorStyle}>{errors.date}</div>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="time">Waktu</label>
          <input id="time" name="time" type="time" value={values.time} onChange={handleChange} style={inputStyle} aria-invalid={errors.time?true:false} aria-describedby={errors.time? 'err-time' : undefined} />
          {errors.time&&<div id="err-time" style={errorStyle}>{errors.time}</div>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="guests">Jumlah Tamu</label>
          <input id="guests" name="guests" type="number" min="1" max="20" value={values.guests} onChange={handleChange} style={inputStyle} aria-invalid={errors.guests?true:false} aria-describedby={errors.guests? 'err-guests' : undefined} />
          {errors.guests&&<div id="err-guests" style={errorStyle}>{errors.guests}</div>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="seating">Pilihan</label>
          <select id="seating" name="seating" value={values.seating} onChange={handleChange} style={inputStyle}>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
          </select>
        </div>
      </div>
      <div style={{display:'flex',gap:12,marginTop:12,flexWrap:'wrap'}}>
        <button type="submit" style={buttonStyle} aria-label="Submit booking">Pesan</button>
        <button type="button" onClick={()=>{setValues({name:'',email:'',date:'',time:'',guests:'2',seating:'indoor'});setErrors({});setSubmitted(false);}} style={{padding:'12px 16px',borderRadius:8,border:'1px solid #dcdcdc',background:'#fff',cursor:'pointer'}}>Reset</button>
      </div>
    </form>
  );
}