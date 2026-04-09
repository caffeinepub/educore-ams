module {
  // Old SchoolSettings type (from previous version — missing Razorpay fields)
  type OldSchoolSettings = {
    schoolName : Text;
    academicYear : Text;
    currentTerm : Text;
    termStartDate : Int;
    termEndDate : Int;
    principalName : Text;
    address : Text;
    phone : Text;
    logoUrl : Text;
    primaryColor : Text;
    accentColor : Text;
    stripePublishableKey : Text;
    stripeSecretKey : Text;
  };

  // New SchoolSettings type (with Razorpay fields added)
  type NewSchoolSettings = {
    schoolName : Text;
    academicYear : Text;
    currentTerm : Text;
    termStartDate : Int;
    termEndDate : Int;
    principalName : Text;
    address : Text;
    phone : Text;
    logoUrl : Text;
    primaryColor : Text;
    accentColor : Text;
    stripePublishableKey : Text;
    stripeSecretKey : Text;
    razorpayKeyId : Text;
    razorpayKeySecret : Text;
  };

  type OldActor = {
    var schoolSettings : ?OldSchoolSettings;
  };

  type NewActor = {
    var schoolSettings : ?NewSchoolSettings;
  };

  public func run(old : OldActor) : NewActor {
    let newSettings = switch (old.schoolSettings) {
      case null null;
      case (?s) ?{
        s with
        razorpayKeyId = "";
        razorpayKeySecret = "";
      };
    };
    { var schoolSettings = newSettings };
  };
};
