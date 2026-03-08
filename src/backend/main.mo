import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Char "mo:core/Char";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
    // Other user metadata if needed
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type BloodType = {
    #APlus;
    #AMinus;
    #BPlus;
    #BMinus;
    #ABPlus;
    #ABMinus;
    #OPlus;
    #OMinus;
  };

  module BloodType {
    public func toText(bloodType : BloodType) : Text {
      switch (bloodType) {
        case (#APlus) { "A+" };
        case (#AMinus) { "A-" };
        case (#BPlus) { "B+" };
        case (#BMinus) { "B-" };
        case (#ABPlus) { "AB+" };
        case (#ABMinus) { "AB-" };
        case (#OPlus) { "O+" };
        case (#OMinus) { "O-" };
      };
    };
  };

  type DonorId = Nat;
  type LabId = Nat;

  type Donor = {
    id : DonorId;
    name : Text;
    bloodGroup : BloodType;
    city : Text;
    phoneNumber : Text;
    isAvailable : Bool;
    owner : Principal;
  };

  module Donor {
    public func compare(donor1 : Donor, donor2 : Donor) : Order.Order {
      Text.compare(donor1.name, donor2.name);
    };
  };

  type Lab = {
    id : LabId;
    name : Text;
    city : Text;
    phoneNumber : Text;
    availableBloodGroups : [BloodType];
    owner : Principal;
  };

  module Lab {
    public func compare(lab1 : Lab, lab2 : Lab) : Order.Order {
      Text.compare(lab1.name, lab2.name);
    };

    public func hasBloodGroup(lab : Lab, bloodGroup : BloodType) : Bool {
      let iter = lab.availableBloodGroups.values();
      iter.any(func(bg) { bg == bloodGroup });
    };
  };

  let donorsMap = Map.empty<DonorId, Donor>();
  let labsMap = Map.empty<LabId, Lab>();

  var nextDonorId = 500;
  var nextLabId = 100;

  public shared ({ caller }) func registerDonor(name : Text, bloodGroup : BloodType, city : Text, phoneNumber : Text, isAvailable : Bool) : async DonorId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register donors");
    };

    let donor : Donor = {
      id = nextDonorId;
      name;
      bloodGroup;
      city;
      phoneNumber;
      isAvailable;
      owner = caller;
    };
    donorsMap.add(nextDonorId, donor);
    nextDonorId += 1;
    donor.id;
  };

  public shared ({ caller }) func updateDonorAvailability(donorId : DonorId, isAvailable : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update donor availability");
    };

    switch (donorsMap.get(donorId)) {
      case (null) { Runtime.trap("Donor not found") };
      case (?donor) {
        // Only the owner or admin can update
        if (donor.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the donor owner or admin can update availability");
        };
        let updatedDonor = { donor with isAvailable };
        donorsMap.add(donorId, updatedDonor);
      };
    };
  };

  public shared ({ caller }) func registerLab(name : Text, city : Text, phoneNumber : Text, availableBloodGroups : [BloodType]) : async LabId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register labs");
    };

    let lab : Lab = {
      id = nextLabId;
      name;
      city;
      phoneNumber;
      availableBloodGroups;
      owner = caller;
    };
    labsMap.add(nextLabId, lab);
    nextLabId += 1;
    lab.id;
  };

  // Helper function for case-insensitive comparison
  func startsWithIgnoreCase(haystack : Text, needle : Text) : Bool {
    let haystackIter = haystack.chars();
    let needleIter = needle.chars();

    func compareChars() : Bool {
      let nextNeedleChar = needleIter.next();
      switch (nextNeedleChar) {
        case (null) { true }; // End of needle reached - match found
        case (?n) {
          let nextHaystackChar = haystackIter.next();
          switch (nextHaystackChar) {
            case (null) { false }; // Haystack ended before needle - no match
            case (?h) {
              if (h.toNat32() >= 65 and h.toNat32() <= 90) {
                // If h is an uppercase ASCII letter (A = 65, Z = 90)
                if ((h.toNat32() + 32).toChar() == n) {
                  // If lowercase of h matches n
                  return compareChars();
                };
              } else if (h == n) {
                // Check for regular case-sensitive equality
                return compareChars();
              };
              false; // No match
            };
          };
        };
      };
    };
    compareChars();
  };

  public query ({ caller }) func searchDonors(bloodGroup : ?BloodType, city : ?Text) : async [Donor] {
    let results = donorsMap.values().filter(
      func(donor) {
        switch (bloodGroup, city) {
          case (?bg, ?ct) {
            donor.bloodGroup == bg and startsWithIgnoreCase(donor.city, ct);
          };
          case (?bg, null) { donor.bloodGroup == bg };
          case (null, ?ct) {
            startsWithIgnoreCase(donor.city, ct);
          };
          case (null, null) { true };
        };
      }
    );
    results.toArray().sort();
  };

  public query ({ caller }) func getAllDonors() : async [Donor] {
    donorsMap.values().toArray().sort();
  };

  public query ({ caller }) func searchLabs(bloodGroup : ?BloodType, city : ?Text) : async [Lab] {
    let results = labsMap.values().filter(
      func(lab) {
        switch (bloodGroup, city) {
          case (?bg, ?ct) {
            Lab.hasBloodGroup(lab, bg) and startsWithIgnoreCase(lab.city, ct);
          };
          case (?bg, null) { Lab.hasBloodGroup(lab, bg) };
          case (null, ?ct) {
            startsWithIgnoreCase(lab.city, ct);
          };
          case (null, null) { true };
        };
      }
    );
    results.toArray().sort();
  };

  public query ({ caller }) func getAllLabs() : async [Lab] {
    labsMap.values().toArray().sort();
  };

  func seedData() {
    // Use a system principal for seeded data
    let systemPrincipal = Principal.fromText("aaaaa-aa");

    let preloadedDonors = [
      {
        id = 1;
        name = "Alice Johnson";
        bloodGroup = #APlus;
        city = "New York";
        phoneNumber = "555-1234";
        isAvailable = true;
        owner = systemPrincipal;
      },
      {
        id = 2;
        name = "Bob Smith";
        bloodGroup = #OMinus;
        city = "Los Angeles";
        phoneNumber = "555-5678";
        isAvailable = false;
        owner = systemPrincipal;
      },
      {
        id = 3;
        name = "Carla Patel";
        bloodGroup = #ABMinus;
        city = "New York";
        phoneNumber = "555-1111";
        isAvailable = true;
        owner = systemPrincipal;
      },
      {
        id = 4;
        name = "Daniel Jones";
        bloodGroup = #BPlus;
        city = "Chicago";
        phoneNumber = "555-2222";
        isAvailable = true;
        owner = systemPrincipal;
      },
      {
        id = 5;
        name = "Emily Brown";
        bloodGroup = #OMinus;
        city = "Los Angeles";
        phoneNumber = "555-3333";
        isAvailable = true;
        owner = systemPrincipal;
      },
    ];

    let preloadedLabs = [
      {
        id = 1;
        name = "LA Blood Center";
        city = "Los Angeles";
        phoneNumber = "555-6543";
        availableBloodGroups = [#APlus, #OPlus, #BMinus];
        owner = systemPrincipal;
      },
      {
        id = 2;
        name = "Downtown Lab";
        city = "Chicago";
        phoneNumber = "555-4455";
        availableBloodGroups = [#OPlus, #BPlus, #APlus];
        owner = systemPrincipal;
      },
      {
        id = 3;
        name = "NY Blood Services";
        city = "New York";
        phoneNumber = "555-8888";
        availableBloodGroups = [#AMinus, #ABPlus, #OPlus];
        owner = systemPrincipal;
      },
    ];

    for (donor in preloadedDonors.values()) {
      donorsMap.add(donor.id, donor);
      nextDonorId += 1;
    };

    for (lab in preloadedLabs.values()) {
      labsMap.add(lab.id, lab);
      nextLabId += 1;
    };
  };

  seedData();
};
