// Sample contacts data
var contacts = [
  { id: 1, name: "Mona Abdo", phone: "(202) 555-0001", email: "mona@email.com", gender: "female" },
  { id: 2, name: "Karim Ali", phone: "(202) 555-0002", email: "karim@email.com", gender: "male" },
  { id: 3, name: "Mohamed", phone: "(202) 555-0003", email: "mohamed@email.com", gender: "male" },
  { id: 4, name: "Eman Ali", phone: "(202) 555-0004", email: "eman@email.com", gender: "female" }
];

var currentContactId = null;
var editingContactId = null;

// Initialize when document is ready
$(document).ready(function() {
  renderContactList();
  setupEventHandlers();
});

// Render the contact list
function renderContactList(filter) {
  filter = filter || "";
  var $list = $("#contactList");
  $list.empty();

  var filtered = contacts.filter(function(c) {
    return c.name.toLowerCase().indexOf(filter.toLowerCase()) !== -1;
  });

  for (var i = 0; i < filtered.length; i++) {
    var contact = filtered[i];
    var $li = $("<li class='contact-item'></li>");
    $li.html(
      "<div class='contact-name'>" + contact.name + "</div>" +
      "<button class='call-btn' data-phone='" + contact.phone + "' data-name='" + contact.name + "'>Call</button>"
    );
    $li.data("contactId", contact.id);
    
    // Click on name to view details
    $li.find(".contact-name").on("click", function() {
      var id = $(this).parent().data("contactId");
      showContactDetail(id);
    });
    
    // Click on call button to call
    $li.find(".call-btn").on("click", function(e) {
      e.stopPropagation();
      var name = $(this).data("name");
      var phone = $(this).data("phone");
      alert("Calling " + name + " at " + phone);
    });
    
    $list.append($li);
  }

  $list.listview("refresh");
}

// Show contact detail page
function showContactDetail(id) {
  currentContactId = id;
  var contact = null;
  
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      contact = contacts[i];
      break;
    }
  }

  if (!contact) return;

  $("#detailName").text(contact.name);
  $("#detailInfo").html(
    "<p><strong>Name:</strong> " + contact.name + "</p>" +
    "<p><strong>Phone:</strong> " + contact.phone + "</p>" +
    "<p><strong>Email:</strong> " + (contact.email || "N/A") + "</p>" +
    "<p><strong>Gender:</strong> " + contact.gender + "</p>"
  );

  $.mobile.changePage("#detailPage");
}

// Setup all event handlers
function setupEventHandlers() {
  // Search filter
  $("#searchInput").on("input", function() {
    renderContactList($(this).val());
  });

  // Edit button
  $("#editBtn").click(function() {
    editingContactId = currentContactId;
    var contact = null;
    
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id === currentContactId) {
        contact = contacts[i];
        break;
      }
    }

    if (contact) {
      $("#formTitle").text("Edit Contact");
      $("#nameInput").val(contact.name);
      $("#phoneInput").val(contact.phone);
      $("#emailInput").val(contact.email || "");
      $("#genderSelect").val(contact.gender);
      $.mobile.changePage("#addPage");
    }
  });

  // Delete button
  $("#deleteBtn").click(function() {
    $.mobile.changePage("#deleteDialog");
  });

  // Call button in detail page
  $("#callBtn").click(function() {
    var contact = null;
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id === currentContactId) {
        contact = contacts[i];
        break;
      }
    }
    if (contact) {
      alert("Calling " + contact.name + " at " + contact.phone);
    }
  });

  // Confirm delete
  $("#confirmDelete").click(function() {
    var newContacts = [];
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id !== currentContactId) {
        newContacts.push(contacts[i]);
      }
    }
    contacts = newContacts;
    renderContactList();
    $.mobile.changePage("#listPage");
    currentContactId = null;
  });

  // Form submission
  $("#contactForm").submit(function(e) {
    e.preventDefault();

    // Clear errors
    $(".error").text("");

    // Get values
    var name = $("#nameInput").val().trim();
    var phone = $("#phoneInput").val().trim();
    var email = $("#emailInput").val().trim();
    var gender = $("#genderSelect").val();

    // Validate
    var isValid = true;

    if (!name) {
      $("#nameError").text("Name is required");
      isValid = false;
    }

    if (!phone) {
      $("#phoneError").text("Phone is required");
      isValid = false;
    }

    if (email && email.indexOf("@") === -1) {
      $("#emailError").text("Invalid email");
      isValid = false;
    }

    if (!isValid) return;

    // Save contact
    if (editingContactId) {
      for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id === editingContactId) {
          contacts[i].name = name;
          contacts[i].phone = phone;
          contacts[i].email = email;
          contacts[i].gender = gender;
          break;
        }
      }
      editingContactId = null;
    } else {
      var maxId = 0;
      for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id > maxId) maxId = contacts[i].id;
      }
      contacts.push({
        id: maxId + 1,
        name: name,
        phone: phone,
        email: email,
        gender: gender
      });
    }

    // Reset form
    $("#contactForm")[0].reset();
    $("#formTitle").text("New Contact");

    renderContactList();
    $.mobile.changePage("#listPage");
  });

  // Reset form when opening add page
  $(document).on("pagebeforeshow", "#addPage", function() {
    if (!editingContactId) {
      $("#contactForm")[0].reset();
      $("#formTitle").text("New Contact");
      $(".error").text("");
    }
  });
}