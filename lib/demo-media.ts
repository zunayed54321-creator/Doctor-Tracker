import doctorPortrait1 from '@/src/assets/images/doctor_portrait_1_1796100334545.jpg';
import doctorPortrait2 from '@/src/assets/images/doctor_portrait_2_1796100335574.jpg';
import doctorPortrait3 from '@/src/assets/images/doctor_portrait_3_1796100336197.jpg';
import doctorPortrait4 from '@/src/assets/images/doctor_portrait_4_1796100336084.jpg';
import hospitalCover1 from '@/src/assets/images/hospital_cover_1_1796100337290.jpg';
import hospitalCover2 from '@/src/assets/images/hospital_cover_2_1796100337467.jpg';

export const DEMO_MEDIA = {
  doctorAvatars: [
    doctorPortrait1.src,
    doctorPortrait2.src,
    doctorPortrait3.src,
    doctorPortrait4.src,
  ],
  hospitalCovers: [hospitalCover1.src, hospitalCover2.src],
} as const;
