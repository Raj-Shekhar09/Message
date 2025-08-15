import React, { useContext, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Ct from './Ct';
import './Login.css';

const Login1 = ({ onFlip }) => {
  const [data, setData] = useState({ _id: '', pwd: '' });
  const [msg, setMsg] = useState('');
  const { updstore } = useContext(Ct);
  const navigate = useNavigate();

  const fun = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const log = () => {
    const v1=process.env.REACT_APP_BASE_URL;
    axios.post(`http://localhost:${v1}/login`, data).then((res) => {
      if (res.data.token !== undefined) {
        updstore({ _id: data._id, token: res.data.token, name: res.data.name, userId: res.data.userId });
        localStorage.setItem('token', res.data.token);
        navigate('/reg');
      } else {
        setMsg(res.data.msg || 'Login failed');
      }
    }).catch(() => {
      setMsg('An error occurred. Please try again.');
    });
  };

  return (
    <div className='form'>
      <h2>Login</h2>
      {msg && <div><b>{msg}</b></div>}
      <label>Email:</label>
      <input type='text' placeholder='Enter Email' name='_id' value={data._id} onChange={fun} />
      <label>Password:</label>
      <input type='password' placeholder='Enter Password' name='pwd' value={data.pwd} onChange={fun} />
      <button onClick={log}>Login</button>
      <p>
        Don't have an Account?{' '}
        <a href='/register' className='link' onClick={(e) => { e.preventDefault(); onFlip(); }}>Register</a>
      </p>
    </div>
  );
};

export default Login1;