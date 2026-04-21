"use client";

import { useEffect, useState } from "react";
import { getCustomer, loginCustomer, registerCustomer } from "../lib/api";

export default function AccountClient() {
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  async function loadCustomer() {
    const token = window.localStorage.getItem("customerAccessToken");
    if (!token) return;
    try {
      const data = await getCustomer(token);
      setCustomer(data.customer);
    } catch (_err) {
      window.localStorage.removeItem("customerAccessToken");
    }
  }

  useEffect(() => {
    loadCustomer();
  }, []);

  async function onLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await loginCustomer(loginEmail, loginPassword);
      window.localStorage.setItem("customerAccessToken", data.customerAccessToken.accessToken);
      await loadCustomer();
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  async function onRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await registerCustomer({
        firstName,
        lastName,
        email: registerEmail,
        password: registerPassword
      });
      window.localStorage.setItem("customerAccessToken", data.customerAccessToken.accessToken);
      setCustomer(data.customer);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  function onLogout() {
    window.localStorage.removeItem("customerAccessToken");
    setCustomer(null);
  }

  if (customer) {
    return (
      <div className="card" style={{ padding: "16px" }}>
        <h2>Welcome, {customer.firstName || "Customer"}</h2>
        <p>{customer.email}</p>
        <button className="button" onClick={onLogout}>
          Log out
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      {error ? <p style={{ color: "crimson" }}>{error}</p> : null}
      <form className="card" style={{ padding: "16px" }} onSubmit={onLogin}>
        <h2>Login</h2>
        <input placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
        <br />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
        />
        <br />
        <br />
        <button className="button" disabled={loading}>
          Sign in
        </button>
      </form>

      <form className="card" style={{ padding: "16px" }} onSubmit={onRegister}>
        <h2>Create account</h2>
        <input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        <br />
        <br />
        <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        <br />
        <br />
        <input placeholder="Email" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} />
        <br />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={registerPassword}
          onChange={(e) => setRegisterPassword(e.target.value)}
        />
        <br />
        <br />
        <button className="button" disabled={loading}>
          Create account
        </button>
      </form>
    </div>
  );
}
