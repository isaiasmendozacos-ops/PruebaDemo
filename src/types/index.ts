export interface Profile {
  id: string;
  name: string;
  role: 'profesor' | 'estudiante';
}

export interface Class {
  id: string;
  title: string;
  description: string;
  date: string;
  type: 'presencial' | 'virtual';
  jitsi_room?: string;
  course_id?: string;
  prof_id: string;
}