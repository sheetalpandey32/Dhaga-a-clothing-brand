
import { useState } from "react";
import { usePathname  } from "next/navigation";

export default function LoginPage(){
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const pathname = usePathname();

    const handleSubmit = async(e) =>{
        e.preventDefault();
        setError("");
        setLoading(true);
        try{
            await login({ email, password });

            router.push('/');
            router.refresh();
        }catch(err){
            setError(err);
        }finally{
            setLoading(false);
        }
    };
}