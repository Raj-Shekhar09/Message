import React, { useState, useContext } from 'react';
import Disp from './Comp/Disp';
import Reg from './Comp/Msg';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Ct from './Comp/Ct';
import Flipcard from './Comp/Flipcard';

const App = () => {
  const [store, setStore] = useState({});

  const updstore = (obj) => {
    setStore({ ...store, ...obj });
  };

  const ProtectedRoute = ({ children }) => {
    const { store } = useContext(Ct);
    return store.token ? children : <Navigate to="/" />;
  };

  const obj = { store, updstore };

  return (
    <BrowserRouter>
      <Ct.Provider value={obj}>
        <Routes>
          <Route path="/" element={<Navigate to="/login1" />} />
          <Route path="/*" element={<Flipcard />} />
          <Route path="/disp" element={<Disp />} />
          <Route path="/reg" element={<ProtectedRoute><Reg /></ProtectedRoute>} />
        </Routes>
      </Ct.Provider>
    </BrowserRouter>
  );
};

export default App;