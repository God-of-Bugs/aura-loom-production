import {NextResponse} from 'next/server'; import {readStore} from '@/lib/localStore';
export async function GET(){return NextResponse.json({products:readStore().products});}
