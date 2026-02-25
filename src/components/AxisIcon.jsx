import { Heart, Users, Banknote, Monitor, RefreshCw, Award, Package, GraduationCap, Activity } from 'lucide-react';

const iconMap = {
    Heart, Users, Banknote, Monitor, RefreshCw, Award, Package, GraduationCap, Activity,
};

export default function AxisIcon({ name, size = 18, color, className }) {
    const Icon = iconMap[name] || Activity;
    return <Icon size={size} color={color} className={className} />;
}
