import { useAuth } from "../context/AuthContext";
import { ShieldCheck, Mail, User, BadgeCheck, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="profile-page">

      <div className="profile-card">

        <Link to="/" className="profile-back">
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="profile-heading">
          <div className="profile-avatar">
            <User size={38} />
          </div>

          <h1>My Profile</h1>
          <p>Manage your ThreatIQ AI account information.</p>
        </div>

        <div className="profile-status">
          <ShieldCheck size={20} />
          <span>Account Overview</span>
          <span className="profile-verified">
            {user?.emailVerified ? "VERIFIED" : "UNVERIFIED"}
          </span>
        </div>

        <div className="profile-details">

          <div className="profile-item">
            <div className="profile-item-icon">
              <Mail size={20} />
            </div>

            <div>
              <small>Email Address</small>
              <p>{user?.email}</p>
            </div>
          </div>

          <div className="profile-item">
            <div className="profile-item-icon">
              <BadgeCheck size={20} />
            </div>

            <div>
              <small>Verification Status</small>
              <p>
                {user?.emailVerified
                  ? "Email successfully verified"
                  : "Email verification pending"}
              </p>
            </div>
          </div>

          <div className="profile-item">
            <div className="profile-item-icon">
              <User size={20} />
            </div>

            <div>
              <small>Firebase User ID</small>
              <p className="profile-uid">{user?.uid}</p>
            </div>
          </div>

        </div>

        <div className="profile-footer">
          <ShieldCheck size={17} />
          Your account is protected by Firebase Authentication.
        </div>

      </div>

    </div>
  );
}