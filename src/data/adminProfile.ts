export interface AdminProfile {
  name: string;
  title: string;
  subtitle: string;
  bio: string;
  image: string;
  phone?: string;
}

const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  name: "Lic. Miriam Martínez",
  title: "Dirección Terapéutica & Enfermera Especialista",
  subtitle: "Pasión por el Bienestar Integral & Terapias Clínicas",
  bio: "Mi Spa Holístico nace de la convicción de que la salud florece cuando cuerpo, mente y energía descansan en sincronía. Un refugio dedicado a restaurar tu equilibrio vital con calidez humana y rigor científico.",
  image: "https://lh3.googleusercontent.com/aida/AEtjO1UoXeP3S0D6n61puRCzGm858fh4nWlfaKqVmyoqFzWD8BggPFruog2_d87-zfmVrC5CHCRnKpBOJVnP90pAxOsDOaiIASnM9VWajD5ndC7C3MKFNNg2a7dJ9K6JBkE-tT0n993ozKmn-ZJqNHOJYYtIiGnca4w1cRTfkT-NtaiWy_JA3tdKdQrRbnL2xNshVfe-sJYaybsovgXHB7d56Qn2iph_nnjCQo28tQm59vUOXBUSrSztw6BzSDLf",
  phone: "+58 412-5199036",
};

export const getStoredAdminProfile = (): AdminProfile => {
  if (typeof window === "undefined") return DEFAULT_ADMIN_PROFILE;
  try {
    const saved = localStorage.getItem("msh_admin_profile");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name) {
        return { ...DEFAULT_ADMIN_PROFILE, ...parsed };
      }
    }
  } catch (e) {
    console.warn("No se pudo cargar el perfil de administrador", e);
  }
  return DEFAULT_ADMIN_PROFILE;
};

export const saveStoredAdminProfile = (profile: AdminProfile): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("msh_admin_profile", JSON.stringify(profile));
  } catch (e) {
    console.warn("No se pudo guardar el perfil de administrador", e);
  }
};
