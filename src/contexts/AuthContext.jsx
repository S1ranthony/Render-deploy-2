import React, { createContext, useState, useEffect, useContext } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  signInWithPopup
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  getDocs
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../services/firebase';

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  MEMBER: 'member',
  GUEST: 'guest'
};

export const PERMISSIONS = {
  CREATE_CONTENT: 'create_content',
  EDIT_CONTENT: 'edit_content',
  DELETE_CONTENT: 'delete_content',
  VIEW_CONTENT: 'view_content',
  VIEW_USERS: 'view_users',
  EDIT_USERS: 'edit_users',
  DELETE_USERS: 'delete_users',
  ASSIGN_ROLES: 'assign_roles',
  MANAGE_SETTINGS: 'manage_settings',
  VIEW_ANALYTICS: 'view_analytics',
  MANAGE_ROLES: 'manage_roles',
  MODERATE_CONTENT: 'moderate_content',
  APPROVE_CONTENT: 'approve_content',
  REMOVE_CONTENT: 'remove_content'
};

const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: [
    PERMISSIONS.CREATE_CONTENT,
    PERMISSIONS.EDIT_CONTENT,
    PERMISSIONS.DELETE_CONTENT,
    PERMISSIONS.VIEW_CONTENT,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.EDIT_USERS,
    PERMISSIONS.ASSIGN_ROLES,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.MODERATE_CONTENT,
    PERMISSIONS.APPROVE_CONTENT,
    PERMISSIONS.REMOVE_CONTENT
  ],
  [ROLES.MODERATOR]: [
    PERMISSIONS.CREATE_CONTENT,
    PERMISSIONS.EDIT_CONTENT,
    PERMISSIONS.VIEW_CONTENT,
    PERMISSIONS.MODERATE_CONTENT,
    PERMISSIONS.APPROVE_CONTENT,
    PERMISSIONS.REMOVE_CONTENT
  ],
  [ROLES.MEMBER]: [
    PERMISSIONS.CREATE_CONTENT,
    PERMISSIONS.EDIT_CONTENT,
    PERMISSIONS.VIEW_CONTENT
  ],
  [ROLES.GUEST]: [PERMISSIONS.VIEW_CONTENT]
};

const DEFAULT_ROLE = ROLES.MEMBER;

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(DEFAULT_ROLE);
  const [userPermissions, setUserPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const hasPermission = (perm) => userPermissions.includes(perm);
  const hasAnyPermission = (perms) => perms.some(p => userPermissions.includes(p));
  const hasAllPermissions = (perms) => perms.every(p => userPermissions.includes(p));
  const hasRole = (role) => userRole === role;
  const hasAnyRole = (roles) => roles.includes(userRole);

  useEffect(() => {
    console.log("AuthProvider → attaching onAuthStateChanged listener");

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userDocRef);

          let userData = userSnap.exists() ? userSnap.data() : null;
          let role = userData?.role || DEFAULT_ROLE;

          // If no document → create one (first login)
          if (!userSnap.exists()) {
            const usersSnap = await getDocs(collection(db, 'users'));
            const isFirst = usersSnap.empty;
            role = isFirst ? ROLES.SUPER_ADMIN : DEFAULT_ROLE;

            const displayName = firebaseUser.displayName || 'User';
            const [firstName = 'User', ...lastNameParts] = displayName.split(' ');
            const lastName = lastNameParts.join(' ') || '';

            await setDoc(userDocRef, {
              uid: firebaseUser.uid,
              firstName,
              lastName,
              email: firebaseUser.email,
              role,
              permissions: ROLE_PERMISSIONS[role] || [],
              isActive: true,
              emailVerified: firebaseUser.emailVerified || false,
              provider: firebaseUser.providerData?.[0]?.providerId || 'unknown',
              photoURL: firebaseUser.photoURL || '',
              createdAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString()
            });

            userData = await getDoc(userDocRef).then(snap => snap.data());
          } else {
            // Update last login
            await updateDoc(userDocRef, {
              lastLoginAt: new Date().toISOString()
            });
          }

          setCurrentUser({ ...firebaseUser, ...userData });
          setUserRole(role);
          setUserPermissions(ROLE_PERMISSIONS[role] || []);
        } catch (err) {
          console.error("Error loading/creating user document:", err);
          setCurrentUser(firebaseUser);
          setUserRole(DEFAULT_ROLE);
          setUserPermissions(ROLE_PERMISSIONS[DEFAULT_ROLE]);
        }
      } else {
        setCurrentUser(null);
        setUserRole(DEFAULT_ROLE);
        setUserPermissions([]);
      }

      setLoading(false);
    });

    return () => {
      console.log("AuthProvider → cleaning up listener");
      unsubscribe();
    };
  }, []);

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result;
    } catch (error) {
      throw error;
    }
  };

  const signup = async (email, password, userData) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      await updateProfile(userCredential.user, {
        displayName: `${userData.firstName} ${userData.lastName}`,
        photoURL: `https://ui-avatars.com/api/?name=${userData.firstName}+${userData.lastName}&background=667eea&color=fff`
      });

      const isFirst = await getDocs(collection(db, 'users')).then(snap => snap.empty);
      const role = isFirst ? ROLES.SUPER_ADMIN : DEFAULT_ROLE;

      await setDoc(doc(db, 'users', userCredential.user.uid), {
        uid: userCredential.user.uid,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        role,
        permissions: ROLE_PERMISSIONS[role],
        isActive: true,
        emailVerified: false,
        provider: 'email',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      });

      return userCredential;
    } catch (error) {
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      await updateDoc(doc(db, 'users', userCredential.user.uid), {
        lastLoginAt: new Date().toISOString()
      });

      return userCredential;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  };

  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email, {
        url: `${window.location.origin}/auth`,
        handleCodeInApp: false
      });
    } catch (error) {
      throw error;
    }
  };

  const value = {
    currentUser,
    userRole,
    userPermissions,
    loading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole,
    ROLES,
    PERMISSIONS,
    loginWithGoogle,
    signup,
    login,
    logout,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};