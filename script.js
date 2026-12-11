const SUPABASE_URL =" https://uzybpieyyngipfpkozvn.supabase.co";
const SUPABASE_KEY = "sb_publishable_7cEwd2D5xigyA97fL3_0Rw_ixtkpObq";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
console.log("SkillSwap Supabase connection loaded!");
console.log(supabaseClient);
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const location = document.getElementById("location").value;
        const teachSkills = document.getElementById("teachSkills").value;
        const learnSkills = document.getElementById("learnSkills").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password
        });

        if (error) {
            alert(error.message);
            return;
        }

        const { error: profileError } = await supabaseClient
            .from("profiles")
            .insert({
                user_id: data.user.id,
                full_name: fullName,
                email: email,
                location: location,
                skills_to_teach: teachSkills,
                skills_to_learn: learnSkills
            });

        if (profileError) {
            alert(profileError.message);
            return;
        }

        alert("Account created successfully!");
        signupForm.reset();
    });
}

// Login System

const loginForm = document.getElementById("loginForm");
console.log("Login form found:", loginForm);
if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            alert(error.message);
            return;
        }

        alert("Login successful! Welcome to SkillSwap.");

        window.location.href = "dashboard.html";
    });
}

// Dashboard System

const dashboardName = document.getElementById("userName");

if (dashboardName) {

    async function loadDashboard() {

        const { data: { user } } =
            await supabaseClient.auth.getUser();

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        const { data, error } = await supabaseClient
            .from("profiles")
            .select("*")
            .eq("user_id", user.id)
            .single();

        if (error) {
            alert(error.message);
            return;
        }

        document.getElementById("userName").textContent =
            "Name: " + data.full_name;

        document.getElementById("userEmail").textContent =
            "Email: " + data.email;

        document.getElementById("teachSkills").textContent =
            data.skills_to_teach;

        document.getElementById("learnSkills").textContent =
            data.skills_to_learn;
            document.getElementById("editFullName").value =
    data.full_name;

document.getElementById("editLocation").value =
    data.location;

document.getElementById("editTeachSkills").value =
    data.skills_to_teach;

document.getElementById("editLearnSkills").value =
    data.skills_to_learn;
    }

    loadDashboard();
    // Update Profile System

const editProfileForm = document.getElementById("editProfileForm");

editProfileForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const { data: { user } } =
        await supabaseClient.auth.getUser();

    const { error } = await supabaseClient
        .from("profiles")
        .update({
            full_name: document.getElementById("editFullName").value,
            location: document.getElementById("editLocation").value,
            skills_to_teach: document.getElementById("editTeachSkills").value,
            skills_to_learn: document.getElementById("editLearnSkills").value
        })
        .eq("user_id", user.id);

    if (error) {
        alert(error.message);
        return;
    }

    alert("Profile updated successfully!");

    loadDashboard();
});

    document.getElementById("logoutBtn")
        .addEventListener("click", async function() {

            await supabaseClient.auth.signOut();

            window.location.href = "login.html";
        });
}


// Explore Skills System

const skillsList = document.getElementById("skillsList");

if (skillsList) {

    async function loadSkills() {

        const { data: { user } } =
            await supabaseClient.auth.getUser();

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        const { data, error } = await supabaseClient
            .from("public_skills")
            .select("*");

        if (error) {
            skillsList.textContent = error.message;
            return;
        }

        skillsList.innerHTML = "";

        if (data.length === 0) {
            skillsList.textContent = "No skills available yet.";
            return;
        }

        data.forEach(function(person) {

            if (person.user_id === user.id) {
                return;
            }

            const card = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = person.full_name;

            const teach = document.createElement("p");
            teach.textContent =
                "Can Teach: " + person.skills_to_teach;

            const learn = document.createElement("p");
            learn.textContent =
                "Wants to Learn: " + person.skills_to_learn;

            const requestBtn = document.createElement("button");
            requestBtn.textContent = "Send Request";

            requestBtn.addEventListener("click", async function() {

                const { error: requestError } =
                    await supabaseClient
                    .from("skill_requests")
                    .insert({
                        sender_id: user.id,
                        receiver_id: person.user_id,
                        requested_skill: person.skills_to_teach
                    });

                if (requestError) {
                    alert(requestError.message);
                    return;
                }

                alert("Skill request sent successfully!");
            });

            card.appendChild(name);
            card.appendChild(teach);
            card.appendChild(learn);
            card.appendChild(requestBtn);

            skillsList.appendChild(card);
        });
    }

    loadSkills();
}

// Skill Requests System

const myRequests = document.getElementById("myRequests");

if (myRequests) {
    async function loadMyRequests() {
        const { data: { user } } =
            await supabaseClient.auth.getUser();

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        const { data, error } = await supabaseClient
            .from("skill_requests")
            .select("*")
            .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
            .order("created_at", { ascending: false });

        if (error) {
            myRequests.textContent = error.message;
            return;
        }

        myRequests.innerHTML = "";

        if (data.length === 0) {
            myRequests.textContent = "No requests yet.";
            return;
        }

        data.forEach(function(request) {
            const card = document.createElement("div");

            const skill = document.createElement("h3");
            skill.textContent = request.requested_skill;

            const status = document.createElement("p");
            status.textContent = "Status: " + request.status;

            card.appendChild(skill);
            card.appendChild(status);
            myRequests.appendChild(card);
        });
    }

    loadMyRequests();
}
// Received Requests System

const receivedRequests = document.getElementById("receivedRequests");

if (receivedRequests) {

    async function loadReceivedRequests() {

        const { data: { user } } =
            await supabaseClient.auth.getUser();

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        const { data, error } = await supabaseClient
            .from("skill_requests")
            .select("*")
            .eq("receiver_id", user.id)
            .order("created_at", { ascending: false });

        if (error) {
            receivedRequests.textContent = error.message;
            return;
        }

        receivedRequests.innerHTML = "";

        if (data.length === 0) {
            receivedRequests.textContent = "No received requests yet.";
            return;
        }

        data.forEach(function(request) {

            const card = document.createElement("div");

            const skill = document.createElement("h3");
            skill.textContent = request.requested_skill;

            const status = document.createElement("p");
            status.textContent = "Status: " + request.status;

            card.appendChild(skill);
            card.appendChild(status);

            if (request.status === "pending") {

                const acceptBtn = document.createElement("button");
                acceptBtn.textContent = "Accept";

                acceptBtn.addEventListener("click", async function() {

                    const { error } = await supabaseClient
                        .from("skill_requests")
                        .update({ status: "accepted" })
                        .eq("id", request.id)
                        .eq("receiver_id", user.id);

                    if (error) {
                        alert(error.message);
                        return;
                    }

                    alert("Request accepted!");
                    loadReceivedRequests();
                });

                const rejectBtn = document.createElement("button");
                rejectBtn.textContent = "Reject";

                rejectBtn.addEventListener("click", async function() {

                    const { error } = await supabaseClient
                        .from("skill_requests")
                        .update({ status: "rejected" })
                        .eq("id", request.id)
                        .eq("receiver_id", user.id);

                    if (error) {
                        alert(error.message);
                        return;
                    }

                    alert("Request rejected!");
                    loadReceivedRequests();
                });

                card.appendChild(acceptBtn);
                card.appendChild(rejectBtn);
            }

            receivedRequests.appendChild(card);
        });
    }

    loadReceivedRequests();
}
// Contact Form System

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("contactName").value;
        const email = document.getElementById("contactEmail").value;
        const message = document.getElementById("contactMessage").value;

        const { error } = await supabaseClient
            .from("contact_messages")
            .insert({
                name: name,
                email: email,
                message: message
            });

        if (error) {
            alert(error.message);
            return;
        }

        alert("Your message has been sent successfully!");

        contactForm.reset();

    });
}
