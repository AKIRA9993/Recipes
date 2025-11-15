//ELEMENTS
const menuToggle = document.getElementById("menuToggle");
const closeBtn = document.getElementById("closeBtn");
const navLinks = document.querySelectorAll(".nav-menu a");
const offcanvasElement = document.getElementById("sideMenu");

//bootstrap offcanvas instance we will use these
//  already available bootstrap methods(components)
//  to modify the offcanvas behavior
//new works as a gate between two things
//if used in requests its a gate between front end and back end
//if used with classes its a gate to create an instance from that class
//now used with bootstrap offcanvas components
const offcanvas = new bootstrap.Offcanvas(offcanvasElement);

//TOGGLE BUTTON ANIMATION
//here we are targeting the offcanvas component show and assigning a specific function to run with it
offcanvasElement.addEventListener("show.bs.offcanvas", function (e) {
  console.log(e);
  //now we activate the css class for opening the side menu button
  menuToggle.classList.add("open");
});

//this event listener is undoing the previous actions
offcanvasElement.addEventListener("hide.bs.offcanvas", function () {
  //removing the class when closing the side menu
  menuToggle.classList.remove("open");
});

//NAVIGATION LINKS HANDLER WITH ES6 FOR EACH LOOP
//we use the NodeList thats returned from querySelectorAll
//we use for each to iterate through all the links through the nodeList

//Main loop to add event listener to each link
navLinks.forEach(function (link) {
  link.addEventListener("click", function (e) {
    e.preventDefault();

    //getting the section name from the data attribute of each link
    const section = this.getAttribute("data-section");
    console.log("loading section: ", section);

    //close offcanvas through bootstrap method
    offcanvas.hide();

    //calling the load section function
    loadSection(section);
  });
});

//LOAD SECTION FUNCTION
function loadSection(section) {
  const mealsContainer = document.getElementById("mealsContainer");

  //assigning section function to switch case
  switch (section) {
    case "search":
      console.log("Loading Search Section...");
      loadSearchSection();
      break;
    case "categories":
      console.log("Loading Categories Section...");
      loadCategoriesSection();
      break;
    case "area":
      console.log("Loading Area Section...");
      loadAreaSection();
      break;
    case "ingredients":
      console.log("Loading Ingredients Section...");
      loadIngredientsSection();
      break;
    case "contact":
      console.log("Loading Contact Section...");
      loadContactSection();
      break;
  }
}

// ===========================UTILITY FUNCTIONS (DRY)============================//
//don't repeat yourself mindset is implemented in these functions 


//  Single function to show loading message
function showLoadingMessage(message = "Loading...") {
  const mealsContainer = document.getElementById("mealsContainer");
  mealsContainer.innerHTML = `<div class="col-12 text-center py-5"><h3>${message}</h3></div>`;
}

//  Single function to fetch data from API
async function fetchFromAPI(url, errorMessage = "Error fetching data") {
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(errorMessage, error);
    showLoadingMessage("❌ Error loading data. Please try again.");
    return null;
  }
}

// DRY: Single function to render HTML from array
function renderHTML(items, generateCardFunction) {
  const mealsContainer = document.getElementById("mealsContainer");
  
  // Build all HTML first, then insert once (better performance)
  let html = "";
  items.forEach(function (item) {
    html += generateCardFunction(item);
  });
  
  mealsContainer.innerHTML = html;
}

//  Single function to load meals by filter (category, area, or ingredient)
async function loadMealsByFilter(filterType, filterValue) {
  showLoadingMessage("Loading Meals...");
  
  const data = await fetchFromAPI(
    `https://www.themealdb.com/api/json/v1/1/filter.php?${filterType}=${filterValue}`
  );
  
  if (data && data.meals) {
    const meals = data.meals.slice(0, 20);
    displayMeals(meals);
  }
}

// ===========================SEARCH SECTION ============================//
function loadSearchSection() {
  const mealsContainer = document.getElementById("mealsContainer");
  mealsContainer.innerHTML = `
     <div class="col-12">
        <div class="search-section py-5">
            <div class="row g-4">
                <div class="col-md-6">
                    <input type="text" 
                           class="form-control form-control-lg bg-dark text-white border-secondary" 
                           id="searchByName" 
                           placeholder="Search By Name...">
                </div>
                <div class="col-md-6">
                    <input type="text" 
                           class="form-control form-control-lg bg-dark text-white border-secondary" 
                           id="searchByLetter" 
                           placeholder="Search By First Letter..." 
                           maxlength="1">
                </div>
            </div>
        </div>
     </div>
     <div class="col-12">
        <div class="row" id="searchResults"></div>
     </div>
  `;

  //adding eventListeners for search inputs
  document.getElementById("searchByName").addEventListener("input", function (e) {
    searchMeals("s", e.target.value);
  });

  document.getElementById("searchByLetter").addEventListener("input", function (e) {
    searchMeals("f", e.target.value);
  });
}

//  Combined search function for both name and letter
async function searchMeals(searchType, searchValue) {
  const searchResults = document.getElementById("searchResults");
  
  if (searchValue.trim() === "") {
    searchResults.innerHTML = "";
    return;
  }

  const data = await fetchFromAPI(
    `https://www.themealdb.com/api/json/v1/1/search.php?${searchType}=${searchValue}`
  );

  if (data && data.meals) {
    const meals = data.meals.slice(0, 20);
    displaySearchResults(meals);
  } else {
    searchResults.innerHTML = `<div class="col-12 text-center py-5"><h3>No Meals Found !👽</h3></div>`;
  }
}

//displaying search results
function displaySearchResults(meals) {
  const searchResults = document.getElementById("searchResults");
  
  // DRY: Build HTML first, then insert once
  let html = "";
  meals.forEach((meal) => {
    html += createMealCard(meal);
  });
  
  searchResults.innerHTML = html;
}

//  Reusable meal card generator
function createMealCard(meal) {
  return `
    <div class="col-md-3">
        <div class="meal-card" data-meal-id="${meal.idMeal}">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="meal-overlay">
                <h3>${meal.strMeal}</h3>
            </div>
        </div>
    </div>
  `;
}

// ===================================CATEGORIES SECTION ======================//
async function loadCategoriesSection() {
  showLoadingMessage("Loading Categories 😪...");

  const data = await fetchFromAPI("https://www.themealdb.com/api/json/v1/1/categories.php");
  
  if (data && data.categories) {
    displayCategories(data.categories);
  }
}

function displayCategories(categories) {
  renderHTML(categories, function (category) {
    return `
      <div class="col-md-3">
          <div class="meal-card" data-filter-type="c" data-filter-value="${category.strCategory}">
              <img src="${category.strCategoryThumb}" alt="${category.strCategory}">
              <div class="meal-overlay">
                  <h3>${category.strCategory}</h3>
                  <p class="small" style="color:black;">${category.strCategoryDescription.substring(0, 100)}...</p>
              </div>
          </div>
      </div>
    `;
  });
}

// ==================== AREA SECTION ====================
async function loadAreaSection() {
  showLoadingMessage("Loading Areas😪...");

  const data = await fetchFromAPI("https://www.themealdb.com/api/json/v1/1/list.php?a=list");
  
  if (data && data.meals) {
    displayAreas(data.meals);
  }
}

function displayAreas(areas) {
  renderHTML(areas, function (area) {
    return `
      <div class="col-md-3">
          <div class="meal-card text-center py-5" data-filter-type="a" data-filter-value="${area.strArea}" style="background-color: #1a1a1a;">
              <i class="fas fa-globe fa-4x mb-3" style="color: #f8b500;"></i>
              <h3>${area.strArea}</h3>
          </div>
      </div>
    `;
  });
}

//======================INGREDIENTS SECTION========================//
async function loadIngredientsSection() {
  showLoadingMessage("Loading Ingredients😪...");

  const data = await fetchFromAPI("https://www.themealdb.com/api/json/v1/1/list.php?i=list");
  
  if (data && data.meals) {
    const ingredients = data.meals.slice(0, 20);
    displayIngredients(ingredients);
  }
}

function displayIngredients(ingredients) {
  renderHTML(ingredients, function (ingredient) {
    return `
      <div class="col-md-3">
          <div class="meal-card text-center py-4" data-filter-type="i" data-filter-value="${ingredient.strIngredient}" style="background-color: #1a1a1a;">
              <i class="fas fa-drumstick-bite fa-3x mb-3" style="color: #f8b500;"></i>
              <h4>${ingredient.strIngredient}</h4>
              <p class="small" style="color:white;">${
                ingredient.strDescription ? ingredient.strDescription.substring(0, 80) + "..." : ""
              }</p>
          </div>
      </div>
    `;
  });
}

// ===========================CONTACT SECTION ======================//
function loadContactSection() {
  const mealsContainer = document.getElementById("mealsContainer");
  mealsContainer.innerHTML = `
      <div class="col-12">
          <div class="contact-section py-5">
              <h2 class="text-center mb-5" style="color: #f8b500;">Contact Us</h2>
              <div class="row justify-content-center">
                  <div class="col-md-8">
                      <form id="contactForm">
                          <div class="row g-3">
                              <div class="col-md-6">
                                  <input type="text" class="form-control form-control-lg bg-dark text-white border-secondary" 
                                         id="nameInput" placeholder="Enter Your Name" required>
                                  <div class="invalid-feedback d-block" id="nameError"></div>
                              </div>
                              <div class="col-md-6">
                                  <input type="email" class="form-control form-control-lg bg-dark text-white border-secondary" 
                                         id="emailInput" placeholder="Enter Your Email" required>
                                  <div class="invalid-feedback d-block" id="emailError"></div>
                              </div>
                              <div class="col-md-6">
                                  <input type="tel" class="form-control form-control-lg bg-dark text-white border-secondary" 
                                         id="phoneInput" placeholder="Enter Your Phone" required>
                                  <div class="invalid-feedback d-block" id="phoneError"></div>
                              </div>
                              <div class="col-md-6">
                                  <input type="number" class="form-control form-control-lg bg-dark text-white border-secondary" 
                                         id="ageInput" placeholder="Enter Your Age" required>
                                  <div class="invalid-feedback d-block" id="ageError"></div>
                              </div>
                              <div class="col-md-6">
                                  <input type="password" class="form-control form-control-lg bg-dark text-white border-secondary" 
                                         id="passwordInput" placeholder="Enter Your Password" required>
                                  <div class="invalid-feedback d-block" id="passwordError"></div>
                              </div>
                              <div class="col-md-6">
                                  <input type="password" class="form-control form-control-lg bg-dark text-white border-secondary" 
                                         id="repasswordInput" placeholder="Reenter Your Password" required>
                                  <div class="invalid-feedback d-block" id="repasswordError"></div>
                              </div>
                              <div class="col-12 text-center mt-4">
                                  <button type="submit" class="btn btn-outline-warning btn-lg px-5" id="submitBtn" disabled>
                                      Submit
                                  </button>
                              </div>
                          </div>
                      </form>
                  </div>
              </div>
          </div>
      </div>
  `;

  // After loading the contact form HTML, initialize form validation
  initializeContactFormValidation();
}

// ===========================CONTACT FORM VALIDATION ======================//
function initializeContactFormValidation() {
  // Get all input fields
  const nameInput = document.getElementById("nameInput");
  const emailInput = document.getElementById("emailInput");
  const phoneInput = document.getElementById("phoneInput");
  const ageInput = document.getElementById("ageInput");
  const passwordInput = document.getElementById("passwordInput");
  const repasswordInput = document.getElementById("repasswordInput");
  const submitBtn = document.getElementById("submitBtn");
  const contactForm = document.getElementById("contactForm");

  //  Validation rules configuration object
  const validationRules = {
    name: {
      regex: /^[a-zA-Z\s]{3,}$/,
      errorMessage: "Name must be at least 3 letters",
      successMessage: "✓ Valid"
    },
    email: {
      regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      errorMessage: "Please enter a valid email",
      successMessage: "✓ Valid"
    },
    phone: {
      regex: /^[0-9]{10,}$/,
      errorMessage: "Phone must be at least 10 digits",
      successMessage: "✓ Valid"
    },
    age: {
      regex: /^[1-9][0-9]?$|^100$/,
      errorMessage: "Age must be between 1 and 100",
      successMessage: "✓ Valid"
    },
    password: {
      regex: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,
      errorMessage: "Password must be 8+ chars with letters & numbers",
      successMessage: "✓ Valid"
    }
  };

  // Validation state object to track each field
  let validationState = {
    name: false,
    email: false,
    phone: false,
    age: false,
    password: false,
    repassword: false,
  };

  // DRY: Generic validation function
  function validateField(fieldName, value, rules) {
    const errorDiv = document.getElementById(`${fieldName}Error`);
    
    if (value === "") {
      errorDiv.textContent = "";
      return false;
    }
    
    if (!rules.regex.test(value)) {
      errorDiv.textContent = rules.errorMessage;
      errorDiv.style.color = "red";
      return false;
    }
    
    errorDiv.textContent = rules.successMessage;
    errorDiv.style.color = "green";
    return true;
  }

  // Function to check if all fields are valid
  function checkAllFieldsValid() {
    const allValid = Object.values(validationState).every((isValid) => isValid);
    submitBtn.disabled = !allValid;
  }

  // input listeners using a loop
  const fields = [
    { input: nameInput, name: "name", rules: validationRules.name },
    { input: emailInput, name: "email", rules: validationRules.email },
    { input: phoneInput, name: "phone", rules: validationRules.phone },
    { input: ageInput, name: "age", rules: validationRules.age },
    { input: passwordInput, name: "password", rules: validationRules.password }
  ];

  fields.forEach(function (field) {
    field.input.addEventListener("input", function () {
      const value = this.value.trim();
      validationState[field.name] = validateField(field.name, value, field.rules);
      
     
      checkAllFieldsValid();
    });
  });

  // Repassword validation (special case)
  repasswordInput.addEventListener("input", function () {
    const value = this.value;
    const errorDiv = document.getElementById("repasswordError");

    if (value === "") {
      errorDiv.textContent = "";
      validationState.repassword = false;
    } else if (value !== passwordInput.value) {
      errorDiv.textContent = "Passwords do not match";
      errorDiv.style.color = "red";
      validationState.repassword = false;
    } else {
      errorDiv.textContent = "✓ Passwords match";
      errorDiv.style.color = "green";
      validationState.repassword = true;
    }
    checkAllFieldsValid();
  });

  // Form submit handler
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    
    // Double check all fields are valid before submission
    if (Object.values(validationState).every((isValid) => isValid)) {
      alert("Form submitted successfully! ✓");
      // Here you can add your actual form submission logic
      contactForm.reset();
      
      // Reset validation state
      Object.keys(validationState).forEach((key) => {
        validationState[key] = false;
      });
      
      // Clear all error messages
      document.querySelectorAll(".invalid-feedback").forEach((el) => {
        el.textContent = "";
      });
      
      // Disable submit button again
      submitBtn.disabled = true;
    }
  });
}

//=====================LOADING INITIAL MEALS(MAIN PAGE)====================//
async function loadInitialMeals() {
  const data = await fetchFromAPI("https://www.themealdb.com/api/json/v1/1/search.php?s=");
  
  if (data && data.meals) {
    const meals = data.meals.slice(0, 20);
    displayMeals(meals);
  }
}

//MAIN PAGE DISPLAY MEALS FUNCTION
function displayMeals(meals) {
  const mealsContainer = document.getElementById("mealsContainer");
  
  // DRY: Build HTML first, then insert once
  let html = "";
  meals.forEach(function (meal) {
    html += createMealCard(meal);
  });
  
  mealsContainer.innerHTML = html;
}

// ===============================MEAL DETAILS================================
async function showMealDetails(mealId) {
  showLoadingMessage("Loading Meal Details😪...");

  const data = await fetchFromAPI(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
  
  if (data && data.meals) {
    displayMealDetails(data.meals[0]);
  }
}

function displayMealDetails(meal) {
  const mealsContainer = document.getElementById("mealsContainer");

  //  Extract ingredients using a loop
  let ingredients = "";
  for (let i = 1; i <= 20; i++) {
    if (meal[`strIngredient${i}`]) {
      ingredients += `<li class="alert alert-info m-2 p-2">${meal[`strMeasure${i}`]} ${meal[`strIngredient${i}`]}</li>`;
    }
  }

  //  Extract tags if they exist
  let tags = "";
  if (meal.strTags) {
    const tagsArray = meal.strTags.split(",");
    tagsArray.forEach((tag) => {
      tags += `<span class="badge bg-danger me-2">${tag}</span>`;
    });
  }

  mealsContainer.innerHTML = `
      <div class="col-12">
          <div class="meal-details py-4">
              <div class="row">
                  <div class="col-md-4">
                      <img src="${meal.strMealThumb}" class="w-100 rounded" alt="${meal.strMeal}">
                      <h2 class="text-center mt-3">${meal.strMeal}</h2>
                  </div>
                  <div class="col-md-8">
                      <h2>Instructions</h2>
                      <p>${meal.strInstructions}</p>
                      
                      <h3 class="mt-4"><strong>Area:</strong> ${meal.strArea}</h3>
                      <h3><strong>Category:</strong> ${meal.strCategory}</h3>
                      
                      <h3 class="mt-4">Recipes:</h3>
                      <ul class="list-unstyled d-flex flex-wrap">
                          ${ingredients}
                      </ul>

                      ${tags ? `<h3 class="mt-4">Tags:</h3><div>${tags}</div>` : ""}

                      <div class="mt-4">
                          ${
                            meal.strSource
                              ? `<a href="${meal.strSource}" target="_blank" class="btn btn-success me-2">Source</a>`
                              : ""
                          }
                          ${
                            meal.strYoutube
                              ? `<a href="${meal.strYoutube}" target="_blank" class="btn btn-danger">YouTube</a>`
                              : ""
                          }
                      </div>
                  </div>
              </div>
          </div>
      </div>
  `;
}

// ===============================EVENT DELEGATION =======================
//  Single event listener for all meal cards instead of inline onclick
document.addEventListener("click", function (e) {
  const mealCard = e.target.closest(".meal-card");
  
  if (mealCard) {
    // Check if it's a meal detail card
    const mealId = mealCard.getAttribute("data-meal-id");
    if (mealId) {
      showMealDetails(mealId);
      return;
    }
    
    // Check if it's a filter card (category, area, ingredient)
    const filterType = mealCard.getAttribute("data-filter-type");
    const filterValue = mealCard.getAttribute("data-filter-value");
    if (filterType && filterValue) {
      loadMealsByFilter(filterType, filterValue);
    }
  }
});

//CALLING INITIAL LOADER
loadInitialMeals();