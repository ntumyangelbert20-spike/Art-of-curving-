export interface Artist {
  id: string;
  name: string;
  bio: string;
  specialty: string;
  avatarUrl: string;
  location: string;
  joinedAt: Date;
}

export interface Artifact {
  id: string;
  title: string;
  description: string;
  category: 'Ceramic' | 'Stone' | 'Wood' | 'Metal' | 'Textile';
  imageUrl: string;
  price: number;
  artistId: string;
  likes: number;
  tags: string[];
  createdAt: Date;
}

export interface Comment {
  id: string;
  artifactId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: Date;
}

export interface Order {
  id: string;
  artifactId: string;
  buyerId: string;
  buyerEmail: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  paymentMethod: string;
  createdAt: Date;
}
