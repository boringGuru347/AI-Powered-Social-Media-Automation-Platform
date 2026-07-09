import api from "@/api/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { login } from "@/services/authService.js";
import { useAuth } from "@/context/AuthContext";
import { GoogleLogin } from "@react-oauth/google";
import { googleLogin } from "@/services/authService";
import { useNavigate } from "react-router-dom";
// console.log(api.defaults.baseURL);

const Login = () => {
  const navigate = useNavigate();
  const { saveToken } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const handleLogin = async (email, password) => {
    try {
      const data = await login(email, password);
      saveToken(data.token);
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
    }
  };
  async function handleGoogleLogin(credentialResponse) {
    try {
      const data = await googleLogin(credentialResponse.credential);

      saveToken(data.token);

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
    }
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            onClick={() => handleLogin(email, password)}
          >
            Login
          </Button>
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => {
                console.error("Google Login Failed");
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
