var contactNameInput = document.getElementById("contactName");
var contactPhoneInput = document.getElementById("contactPhone");
var contactEmailInput = document.getElementById("contactEmail");
var contactAddressInput = document.getElementById("contactAddress");
var contactGroupInput = document.getElementById("contactGroup");
var contactNotesInput = document.getElementById("contactNotes");
var contactFavoriteInput = document.getElementById("contactFavorite");
var contactEmergencyInput = document.getElementById("contactEmergency");

var contactForm = document.getElementById("contactForm");
var searchInput = document.getElementById("searchInput");
var contactsGrid = document.getElementById("contactsGrid");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");
var totalCount = document.getElementById("totalCount");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsSub = document.getElementById("contactsSub");
var contactsTitle = document.getElementById("contactsTitle");
var modalTitle = document.getElementById("modalTitle");
var saveContactBtn = document.getElementById("saveContactBtn");

var contactModalEl = document.getElementById("contactModal");
var contactModal = new bootstrap.Modal(contactModalEl);

var contactsList = [];
var updatedIndex = -1;
var currentFilter = "all";

if (localStorage.getItem("contactsList") != null) {
  contactsList = JSON.parse(localStorage.getItem("contactsList"));
}

displayContacts();
updateStatsAndSidebars();

contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
  saveContact();
});

searchInput.addEventListener("input", function () {
  displayContacts();
});

function validateName() {
  var nameRegex = /^[a-zA-Z\s]{3,30}$/;
  if (nameRegex.test(contactNameInput.value)) {
    contactNameInput.classList.remove("is-invalid");
    contactNameInput.classList.add("is-valid");
    return true;
  } else {
    contactNameInput.classList.add("is-invalid");
    contactNameInput.classList.remove("is-valid");
    return false;
  }
}

function validatePhone() {
  var phoneRegex = /^[+]?[0-9]{10,15}$/;
  if (phoneRegex.test(contactPhoneInput.value)) {
    contactPhoneInput.classList.remove("is-invalid");
    contactPhoneInput.classList.add("is-valid");
    return true;
  } else {
    contactPhoneInput.classList.add("is-invalid");
    contactPhoneInput.classList.remove("is-valid");
    return false;
  }
}

function validateEmail() {
  var emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (emailRegex.test(contactEmailInput.value)) {
    contactEmailInput.classList.remove("is-invalid");
    contactEmailInput.classList.add("is-valid");
    return true;
  } else {
    contactEmailInput.classList.add("is-invalid");
    contactEmailInput.classList.remove("is-valid");
    return false;
  }
}

function saveContact() {
  var isNameValid = validateName();
  var isPhoneValid = validatePhone();
  var isEmailValid = validateEmail();

  if (!isNameValid || !isPhoneValid || !isEmailValid) {
    Swal.fire({
      icon: "error",
      title: "Invalid Input",
      text: "Please enter a valid name, phone number, and email address."
    });
    return;
  }

  var contact = {
    name: contactNameInput.value,
    phone: contactPhoneInput.value,
    email: contactEmailInput.value,
    address: contactAddressInput.value,
    group: contactGroupInput.value,
    notes: contactNotesInput.value,
    isFavorite: contactFavoriteInput.checked,
    isEmergency: contactEmergencyInput.checked
  };

  if (updatedIndex === -1) {
    contactsList.push(contact);
    localStorage.setItem("contactsList", JSON.stringify(contactsList));
    displayContacts();
    updateStatsAndSidebars();
    clearForm();
    contactModal.hide();

    Swal.fire({
      icon: "success",
      title: "Added!",
      text: "Contact has been added successfully.",
      timer: 1800,
      showConfirmButton: false
    });
  } else {
    contactsList[updatedIndex] = contact;
    localStorage.setItem("contactsList", JSON.stringify(contactsList));
    displayContacts();
    updateStatsAndSidebars();
    clearForm();
    updatedIndex = -1;
    modalTitle.innerHTML = "Add New Contact";
    saveContactBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i>Add Contact';
    contactModal.hide();

    Swal.fire({
      icon: "success",
      title: "Updated!",
      text: "Contact has been updated successfully.",
      timer: 1800,
      showConfirmButton: false
    });
  }
}

function clearForm() {
  contactNameInput.value = "";
  contactPhoneInput.value = "";
  contactEmailInput.value = "";
  contactAddressInput.value = "";
  contactGroupInput.value = "";
  contactNotesInput.value = "";
  contactFavoriteInput.checked = false;
  contactEmergencyInput.checked = false;

  contactNameInput.classList.remove("is-valid", "is-invalid");
  contactPhoneInput.classList.remove("is-valid", "is-invalid");
  contactEmailInput.classList.remove("is-valid", "is-invalid");
}

function getInitials(name) {
  var parts = name.split(" ");
  var letters = "";
  for (var i = 0; i < parts.length; i++) {
    if (parts[i].length > 0 && letters.length < 2) {
      letters += parts[i][0].toUpperCase();
    }
  }
  return letters || "?";
}

function displayContacts() {
  var searchText = searchInput.value.toLowerCase();
  var html = "";

  if (contactsList.length === 0) {
    contactsGrid.innerHTML =
      '<div class="col-12">' +
      '<div class="empty-state">' +
      '<div class="empty-icon"><i class="fa-solid fa-address-book"></i></div>' +
      '<h5>No contacts found</h5>' +
      '<p>Click "Add Contact" to get started</p>' +
      '</div>' +
      '</div>';
    return;
  }

  for (var i = 0; i < contactsList.length; i++) {
    var c = contactsList[i];

    if (currentFilter === "favorites" && !c.isFavorite) {
      continue;
    }
    if (currentFilter === "emergency" && !c.isEmergency) {
      continue;
    }

    var matchesSearch =
      c.name.toLowerCase().includes(searchText) ||
      c.phone.toLowerCase().includes(searchText) ||
      c.email.toLowerCase().includes(searchText);

    if (!matchesSearch) {
      continue;
    }

    var initials = getInitials(c.name);
    var colorClass = "avatar-color-" + (i % 5);
    var favBadge = c.isFavorite
      ? '<span class="avatar-badge badge-star"><i class="fa-solid fa-star"></i></span>'
      : "";
    var emergBadge = c.isEmergency
      ? '<span class="avatar-badge badge-emerg"><i class="fa-solid fa-heart-pulse"></i></span>'
      : "";

    var addressHtml = "";
    if (c.address != "") {
      addressHtml =
        '<div class="info-line">' +
        '<span class="mini-icon mini-address"><i class="fa-solid fa-location-dot"></i></span>' +
        '<span>' + c.address + '</span>' +
        '</div>';
    }

    var groupTag = "";
    if (c.group != "") {
      groupTag = '<span class="group-tag">' + c.group + '</span>';
    }

    var emergTag = "";
    if (c.isEmergency) {
      emergTag = '<span class="emerg-tag"><i class="fa-solid fa-heart-pulse me-1"></i>Emergency</span>';
    }

    var favBtnClass = c.isFavorite ? "action-btn btn-fav active" : "action-btn btn-fav";
    var favIcon = c.isFavorite ? "fa-solid fa-star" : "fa-regular fa-star";

    var emergBtnClass = c.isEmergency ? "action-btn btn-emerg active" : "action-btn btn-emerg";
    var emergIcon = c.isEmergency ? "fa-solid fa-heart-pulse" : "fa-regular fa-heart";

    html +=
      '<div class="col-md-6">' +
      '<div class="contact-card">' +
      '<div class="contact-card-body">' +
      '<div class="d-flex align-items-start gap-3 mb-3">' +
      '<div class="avatar-wrap">' +
      '<div class="contact-avatar ' + colorClass + '">' + initials + '</div>' +
      favBadge +
      emergBadge +
      '</div>' +
      '<div class="flex-grow-1 overflow-hidden pt-1">' +
      '<h3 class="contact-name">' + c.name + '</h3>' +
      '<div class="info-line mb-0">' +
      '<span class="mini-icon mini-phone"><i class="fa-solid fa-phone"></i></span>' +
      '<span>' + c.phone + '</span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="info-line">' +
      '<span class="mini-icon mini-email"><i class="fa-solid fa-envelope"></i></span>' +
      '<span>' + c.email + '</span>' +
      '</div>' +
      addressHtml +
      '<div class="tags-row">' +
      groupTag +
      emergTag +
      '</div>' +
      '</div>' +
      '<div class="contact-card-footer">' +
      '<div class="d-flex gap-2">' +
      '<a href="tel:' + c.phone + '" class="action-btn btn-call" title="Call"><i class="fa-solid fa-phone"></i></a>' +
      '<a href="mailto:' + c.email + '" class="action-btn btn-mail" title="Email"><i class="fa-solid fa-envelope"></i></a>' +
      '</div>' +
      '<div class="d-flex gap-2">' +
      '<button type="button" class="' + favBtnClass + '" onclick="toggleFavorite(' + i + ')" title="Favorite"><i class="' + favIcon + '"></i></button>' +
      '<button type="button" class="' + emergBtnClass + '" onclick="toggleEmergency(' + i + ')" title="Emergency"><i class="' + emergIcon + '"></i></button>' +
      '<button type="button" class="action-btn btn-edit" onclick="editContact(' + i + ')" title="Edit"><i class="fa-solid fa-pen"></i></button>' +
      '<button type="button" class="action-btn btn-delete" onclick="deleteContact(' + i + ')" title="Delete"><i class="fa-solid fa-trash"></i></button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  contactsGrid.innerHTML = html;
}

function updateStatsAndSidebars() {
  var favNum = 0;
  var emergNum = 0;
  var favHtml = "";
  var emergHtml = "";

  for (var i = 0; i < contactsList.length; i++) {
    var c = contactsList[i];
    var initials = getInitials(c.name);
    var colorClass = "avatar-color-" + (i % 5);

    if (c.isFavorite) {
      favNum++;
      favHtml +=
        '<div class="side-item side-item-fav">' +
        '<div class="side-avatar ' + colorClass + '">' + initials + '</div>' +
        '<div class="side-info">' +
        '<p class="side-name">' + c.name + '</p>' +
        '<p class="side-phone">' + c.phone + '</p>' +
        '</div>' +
        '<a href="tel:' + c.phone + '" class="side-call-btn side-call-fav" title="Call"><i class="fa-solid fa-phone"></i></a>' +
        '</div>';
    }

    if (c.isEmergency) {
      emergNum++;
      emergHtml +=
        '<div class="side-item side-item-emerg">' +
        '<div class="side-avatar ' + colorClass + '">' + initials + '</div>' +
        '<div class="side-info">' +
        '<p class="side-name">' + c.name + '</p>' +
        '<p class="side-phone">' + c.phone + '</p>' +
        '</div>' +
        '<a href="tel:' + c.phone + '" class="side-call-btn side-call-emerg" title="Call"><i class="fa-solid fa-phone"></i></a>' +
        '</div>';
    }
  }

  totalCount.innerHTML = contactsList.length;
  favoritesCount.innerHTML = favNum;
  emergencyCount.innerHTML = emergNum;
  contactsSub.innerHTML = "Manage and organize your " + contactsList.length + " contacts";

  if (favHtml == "") {
    favoritesList.innerHTML = '<p class="side-empty">No favorites yet</p>';
  } else {
    favoritesList.innerHTML = favHtml;
  }

  if (emergHtml == "") {
    emergencyList.innerHTML = '<p class="side-empty">No emergency contacts</p>';
  } else {
    emergencyList.innerHTML = emergHtml;
  }
}

function editContact(index) {
  updatedIndex = index;
  var c = contactsList[index];

  contactNameInput.value = c.name;
  contactPhoneInput.value = c.phone;
  contactEmailInput.value = c.email;
  contactAddressInput.value = c.address;
  contactGroupInput.value = c.group;
  contactNotesInput.value = c.notes;
  contactFavoriteInput.checked = c.isFavorite;
  contactEmergencyInput.checked = c.isEmergency;

  contactNameInput.classList.remove("is-valid", "is-invalid");
  contactPhoneInput.classList.remove("is-valid", "is-invalid");
  contactEmailInput.classList.remove("is-valid", "is-invalid");

  modalTitle.innerHTML = "Edit Contact";
  saveContactBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i>Update Contact';
  contactModal.show();
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete " + contactsList[index].name + "?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it!"
  }).then(function (result) {
    if (result.isConfirmed) {
      contactsList.splice(index, 1);
      localStorage.setItem("contactsList", JSON.stringify(contactsList));
      displayContacts();
      updateStatsAndSidebars();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        timer: 1600,
        showConfirmButton: false
      });
    }
  });
}

function toggleFavorite(index) {
  contactsList[index].isFavorite = !contactsList[index].isFavorite;
  localStorage.setItem("contactsList", JSON.stringify(contactsList));
  displayContacts();
  updateStatsAndSidebars();
}

function toggleEmergency(index) {
  contactsList[index].isEmergency = !contactsList[index].isEmergency;
  localStorage.setItem("contactsList", JSON.stringify(contactsList));
  displayContacts();
  updateStatsAndSidebars();
}

function filterContacts(type) {
  currentFilter = type;

  document.getElementById("filterAllBtn").classList.remove("active");
  document.getElementById("filterFavBtn").classList.remove("active");
  document.getElementById("filterEmergBtn").classList.remove("active");

  if (type === "all") {
    document.getElementById("filterAllBtn").classList.add("active");
    contactsTitle.innerHTML = "All Contacts";
  } else if (type === "favorites") {
    document.getElementById("filterFavBtn").classList.add("active");
    contactsTitle.innerHTML = "Favorite Contacts";
  } else if (type === "emergency") {
    document.getElementById("filterEmergBtn").classList.add("active");
    contactsTitle.innerHTML = "Emergency Contacts";
  }

  displayContacts();
}
