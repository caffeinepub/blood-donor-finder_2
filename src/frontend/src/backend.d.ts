import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type DonorId = bigint;
export interface Donor {
    id: DonorId;
    owner: Principal;
    city: string;
    name: string;
    isAvailable: boolean;
    bloodGroup: BloodType;
    phoneNumber: string;
}
export type LabId = bigint;
export interface Lab {
    id: LabId;
    owner: Principal;
    city: string;
    name: string;
    availableBloodGroups: Array<BloodType>;
    phoneNumber: string;
}
export interface UserProfile {
    name: string;
}
export enum BloodType {
    OMinus = "OMinus",
    ABPlus = "ABPlus",
    BPlus = "BPlus",
    ABMinus = "ABMinus",
    AMinus = "AMinus",
    APlus = "APlus",
    OPlus = "OPlus",
    BMinus = "BMinus"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllDonors(): Promise<Array<Donor>>;
    getAllLabs(): Promise<Array<Lab>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerDonor(name: string, bloodGroup: BloodType, city: string, phoneNumber: string, isAvailable: boolean): Promise<DonorId>;
    registerLab(name: string, city: string, phoneNumber: string, availableBloodGroups: Array<BloodType>): Promise<LabId>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchDonors(bloodGroup: BloodType | null, city: string | null): Promise<Array<Donor>>;
    searchLabs(bloodGroup: BloodType | null, city: string | null): Promise<Array<Lab>>;
    updateDonorAvailability(donorId: DonorId, isAvailable: boolean): Promise<void>;
}
