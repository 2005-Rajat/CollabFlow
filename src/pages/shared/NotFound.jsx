import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-screen grid place-items-center px-6 text-center" style={{ background: "#050719", color: "#fff" }}>
            <div className="max-w-md">
                <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl" style={{ background: "linear-gradient(135deg,#6657e8,#9061f9)", boxShadow: "0 12px 30px rgba(102,87,232,.45)" }}>
                    <Compass size={30} />
                </div>
                <p className="text-sm font-bold tracking-widest" style={{ color: "#a78bfa" }}>ERROR 404</p>
                <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">Hmm, we can't find that page.</h1>
                <p className="mt-3 text-slate-400 leading-relaxed">
                    The link might be old, or there's a typo in the address. No worries, let's get you back on track.
                </p>
                <Link to="/" className="btn btn-primary mt-8 inline-flex">
                    <ArrowLeft size={16} /> Back to CollabFlow
                </Link>
            </div>
        </div>
    );
}