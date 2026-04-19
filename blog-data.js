const HEALTH_TIPS_DATA = {
  heart: {
    name: "Heart",
    name_hi: "दिल",
    blogs: [
      {
        id: "heart_walking",
        title: "Walking for Heart Health",
        title_hi: "Brisk Walking se Heart Health Behtar Banayein",
        desc: "Just 30 minutes of brisk walking can significantly reduce heart disease risk profile.",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=800",
        caption: "Brisk walking improves heart health and blood circulation.",
        caption_hi: "तेज़ चलना दिल की सेहत और रक्त संचार में सुधार करता है।",
        content: `
          <p>Walking is one of the simplest yet most effective ways to strengthen your heart. Brisk walking for at least 30 minutes most days of the week helps lower blood pressure, improve circulation, and maintain a healthy weight.</p>
          <h4>Why Walking Works</h4>
          <p>When you walk briskly, your heart rate increases, causing your heart to pump more blood to the muscles. Over time, this makes the heart stronger and more efficient at pumping blood throughout the body. It also helps manage cholesterol levels by increasing "good" HDL cholesterol and lowering "bad" LDL cholesterol.</p>
          <h4>Getting Started</h4>
          <ul>
            <li>Start with 10-15 minutes if you are new to exercise.</li>
            <li>Use supportive, comfortable walking shoes.</li>
            <li>Maintain a pace where you can talk but feel slightly breathless.</li>
          </ul>
          <p>Consistency is key. Whether it's a morning walk in the park or a brisk stroll during lunch, your heart will thank you for the movement.</p>
        `,
        content_hi: `
          <p>Walking heart ko majboot banane ka sabse simple aur asardaar tareeka hai. Hafte ke zyadaatar dino me roz kam se kam 30 minutes brisk walking karne se blood pressure lower hota hai, blood circulation improve hoti hai aur body weight sahi rehta hai.</p>
          <h4>Walking Kyun Zaroori Hai?</h4>
          <p>Jab aap tez chalte (brisk walking) hain, toh aapki heart rate badh jati hai, jisse heart muscles ko zyada blood pump karna padta hai. Dhire-dhire, isse aapka heart strong banta hai aur body me blood circulation behtar hoti hai. Ye cholesterol levels ko manage karne me bhi help karta hai — good HDL cholesterol badhata hai aur bad LDL cholesterol kam karta hai.</p>
          <h4>Kaise Shuru Karein?</h4>
          <ul>
            <li>Agar aap beginner hain, toh starting me 10-15 minutes chalein.</li>
            <li>Hamesha soft aur comfortable walking shoes pehnein.</li>
            <li>Itni speed rakhein ki aap baat kar sakein lekin thodi saans phule.</li>
          </ul>
          <p>Rozana chalna hi sabse bada formula hai. Morning walk ho ya lunch ke baad ki walk, thodi si movement aapke heart ki lambi umar ke liye bohot zaroori hai.</p>
        `
      },
      {
        id: "heart_magnesium",
        title: "Magnesium & Heart Rhythm",
        title_hi: "Magnesium: Heart Rhythm ko Rakhein Stable",
        desc: "Magnesium plays a vital role in maintaining a steady heartbeat and blood pressure.",
        image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=800",
        caption: "Leafy greens and nuts are excellent sources of heart-stabilizing magnesium.",
        caption_hi: "हरी सब्जियां और मेवे हृदय को स्थिर करने वाले मैग्नीशियम के उत्कृष्ट स्रोत हैं।",
        content: `
          <p>Magnesium is an essential mineral that acts as a natural "gatekeeper" for your heart's electrical system. It helps keep your heartbeat steady and your blood vessels relaxed.</p>
          <h4>The Connection</h4>
          <p>Magnesium helps pump sodium and potassium across cell membranes, a process crucial for heart muscle contraction. Low magnesium levels have been linked to heart arrhythmias and increased blood pressure because the heart muscle can't relax properly.</p>
          <h4>Sources of Magnesium</h4>
          <ul>
            <li>Dark leafy greens like spinach and kale.</li>
            <li>Nuts and seeds, especially pumpkin seeds and almonds.</li>
            <li>Whole grains like brown rice and quinoa.</li>
          </ul>
          <p>Before starting any supplements, it is important to consult with a healthcare professional to determine the right dosage for your specific cardiovascular needs.</p>
        `,
        content_hi: `
          <p>Magnesium ek aisa mineral hai jo heart ke electrical system ke liye "gatekeeper" ki tarah kaam karta hai. Ye heart ki dhabkan (heartbeat) ko steady rakhta hai aur blood vessels ko relax karta hai.</p>
          <h4>Iska Connection Kya Hai?</h4>
          <p>Magnesium cell membranes me sodium aur potassium ko pump karne me help karta hai, jo heart muscles ke contraction ke liye zaroori hai. Body me Magnesium kam hone se heart arrhythmias (irregular heartbeat) aur badha hua blood pressure ho sakta hai, kyunki muscles thik se relax nahi ho paate.</p>
          <h4>Magnesium ke Sources</h4>
          <ul>
            <li>Spinach aur Kale jaise dark leafy greens.</li>
            <li>Nuts aur seeds (Badam, kaddu ke beej).</li>
            <li>Brown rice aur Quinoa jaise whole grains.</li>
          </ul>
          <p>Koi bhi supplement shuru karne se pehle apne doctor se consult zaroori karein, taaki aapko sahi dosage mil sake.</p>
        `
      }
    ],
    videos: [
      { title: "Heart Healthy Foods", id: "0v9WpU6N0Zk" },
      { title: "Cardio for Beginners", id: "ml6cT4AZdqI" }
    ]
  },
  brain: {
    name: "Brain",
    name_hi: "मस्तिष्क",
    blogs: [
      {
        id: "brain_omega3",
        title: "Brain-Boosting Omega-3s",
        title_hi: "Omega-3 Fatty Acids: Brain Power Badhayein",
        desc: "Fatty acids found in fish and walnuts are essential for cognitive function and memory.",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800",
        caption: "Fatty fish and walnuts provide critical Omega-3s for brain cell health.",
        caption_hi: "फैटी मछली और अखरोट मस्तिष्क कोशिका स्वास्थ्य के लिए महत्वपूर्ण ओमेगा-3 प्रदान करते हैं।",
        content: `
          <p>Omega-3 fatty acids are the building blocks of brain cell membranes. Since your body cannot produce them efficiently, getting them through diet is critical for lifelong cognitive health.</p>
          <h4>Memory and Focus</h4>
          <p>Research suggests that DHA, a specific type of Omega-3, is particularly important for maintaining brain structure. High intake is associated with better memory performance and a lower risk of cognitive decline as we age.</p>
          <h4>Best Diet Sources</h4>
          <ul>
            <li>Fatty fish like salmon, mackerel, and sardines.</li>
            <li>Walnuts and chia seeds.</li>
            <li>Algae-based supplements for vegetarians.</li>
          </ul>
          <p>Incorporating these foods twice a week can provide a significant boost to your brain's processing speed and overall mental clarity.</p>
        `,
        content_hi: `
          <p>Omega-3 fatty acids brain cell membranes ke liye building blocks ki tarah hote hain. Hamari body ise khud thik se nahi bana sakti, isliye diet se ise lena cognitive health ke liye bohot zaroori hai.</p>
          <h4>Memory aur Focus</h4>
          <p>Research batati hai ki DHA (ek type ka Omega-3) brain structure ko maintain rakhne ke liye bohot zaroori hai. Iska sahi intake memory ko tez banata hai aur budhape me cognitive decline ke risk ko kam karta hai.</p>
          <h4>Diet me Kya Shamil Karein?</h4>
          <ul>
            <li>Salmon, mackerel aur sardines jaisi machhliyaan.</li>
            <li>Walnuts (Akhrot) aur Chia seeds.</li>
            <li>Vegetarians ke liye Algae-based supplements.</li>
          </ul>
          <p>Inhe hafte me do baar khane se aapke brain ki processing speed aur mental clarity badh sakti hai.</p>
        `
      },
      {
        id: "brain_sleep",
        title: "Sleep & Cognitive Health",
        title_hi: "Acchi Neend: Brain ko Fresh Rakhne ke liye Zaroori",
        desc: "Quality sleep allows the brain to clear out toxins and consolidate new memories.",
        image: "https://images.unsplash.com/photo-1511295742364-917533bc3ed2?auto=format&fit=crop&q=80&w=800",
        caption: "Deep sleep is the brain's natural way of clearing metabolic toxins.",
        caption_hi: "गहरी नींद मेटाबॉलिक विषाक्त पदार्थों को साफ करने का मस्तिष्क का प्राकृतिक तरीका है।",
        content: `
          <p>While you sleep, your brain is far from inactive. It's busy performing "waste management" via the glymphatic system, which clears out protein buildups that can lead to neurological issues.</p>
          <h4>Consolidation of Memory</h4>
          <p>During deep sleep, your brain moves information from short-term to long-term storage. Chronic sleep deprivation prevents this process, leading to "brain fog" and difficulty learning new skills.</p>
          <h4>Sleep Hygiene Tips</h4>
          <ul>
            <li>Maintain a consistent schedule, even on weekends.</li>
            <li>Keep the bedroom cool, dark, and quiet.</li>
            <li>Avoid blue light from screens at least one hour before bed.</li>
          </ul>
          <p>Aim for 7-9 hours of restorative sleep to ensure your brain can function at its peak performance the following day.</p>
        `,
        content_hi: `
          <p>Jab aap sote hain, aapka brain relax nahi balki "waste management" ka kaam kar raha hota hai. Glymphatic system ke zariye brain toxins aur proteins ko saaf karta hai jo neurological issues paida kar sakte hain.</p>
          <h4>Memory Kaise Banti Hai?</h4>
          <p>Deep sleep ke dauran brain information ko short-term se long-term storage me move karta hai. Naai puri na hone se "brain fog" aur naye kaam seekhne me mushkil ho sakti hai.</p>
          <h4>Behtar Neend ke Tips</h4>
          <ul>
            <li>Ek hi time par sone ki aadat daalein.</li>
            <li>Room ko thanda aur andhera rakhein.</li>
            <li>Sone se 1 ghanta pehle mobile screen se door rahein.</li>
          </ul>
          <p>Roz 7-9 ghante ki acchi neend lein taaki aapka dimag agle din puri energy ke saath kaam kar sake.</p>
        `
      }
    ],
    videos: [
      { title: "Exercises for Brain Power", id: "rS_n9X2Q8f8" },
      { title: "Meditation for Focus", id: "inpS536968M" }
    ]
  },
  lungs: {
    name: "Lungs",
    name_hi: "फेफड़े",
    blogs: [
      {
        id: "lungs_breathing",
        title: "Deep Breathing Benefits",
        title_hi: "Deep Breathing ke Fayde: Lungs ki Capacity Badhayeइन",
        desc: "Diaphragmatic breathing helps improve lung capacity and reduces stress levels.",
        image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800",
        caption: "Deep diaphragmatic breathing maximizes oxygen exchange.",
        caption_hi: "गहरी डायाफ्रामिक सांस ऑक्सीजन विनिमय को अधिकतम करती है।",
        content: `
          <p>Most people use only the top portion of their lungs when breathing. Diaphragmatic or "belly breathing" engages the entire lung capacity and can have profound effects on your nervous system.</p>
          <h4>Oxygen Efficiency</h4>
          <p>By breathing deeply, you allow for better gas exchange in the lower parts of your lungs. This increases the amount of oxygen reaching your bloodstream and helps your body eliminate carbon dioxide more effectively.</p>
          <h4>The Technique</h4>
          <ul>
            <li>Sit or lie down in a comfortable position.</li>
            <li>Place one hand on your chest and the other on your belly.</li>
            <li>Inhale slowly through your nose, ensuring your belly rises more than your chest.</li>
            <li>Exhale slowly through pursed lips.</li>
          </ul>
          <p>Practicing this for 5-10 minutes a day can strengthen your diaphragm and reduce the "fight or flight" stress response.</p>
        `,
        content_hi: `
          <p>Zyadaatar log saans lete waqt sirf phephdo (lungs) ke upri hisse ka use karte hain. Diaphragmatic ya "belly breathing" pure lungs ko engage karti hai aur nervous system ko relax rakhti hai.</p>
          <h4>Oxygen Efficiency Kaise Badhti Hai?</h4>
          <p>Gahri saans lene se lungs ke nichle hisse me gas exchange behtar hota hai. Isse blood me oxygen ka level badhta hai aur body waste (CO2) ko thik se bahar nikaal paati hai.</p>
          <h4>Sahi Tareeka:</h4>
          <ul>
            <li>Aram se baith jayein ya let jayein.</li>
            <li>Ek haath abdomen/belly par aur dusra chest par rakhein.</li>
            <li>Naak se gahri saans lein aur dekhein ki belly chest se zyada upar aa rahi hai.</li>
            <li>Dhire-dhire saans bahar nikalein.</li>
          </ul>
          <p>Din me 5-10 minutes ye practice karne se diaphragm strong banta hai aur stress level kam hota hai.</p>
        `
      },
      {
        id: "lungs_airquality",
        title: "Air Quality Tips",
        title_hi: "Air Quality aur Aapke Lungs: Kaise Karein Bachao?",
        desc: "Simple ways to protect your lungs from indoor and outdoor pollutants.",
        image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800",
        caption: "High-quality indoor air protects your lungs from long-term inflammation.",
        caption_hi: "उच्च गुणवत्ता वाली आंतरिक हवा आपके फेफड़ों को दीर्घकालिक सूजन से बचाती है।",
        content: `
          <p>Your lungs are constantly filtering the air you breathe. Reducing exposure to pollutants can significantly lower the risk of chronic respiratory diseases like asthma and COPD.</p>
          <h4>Indoor Air Protection</h4>
          <p>Indoor air can sometimes be more polluted than outdoor air. To protect yourself, ensure proper ventilation when cooking, avoid using synthetic air fresheners, and consider using HEPA air purifiers in bedrooms.</p>
          <h4>Outdoor Awareness</h4>
          <ul>
            <li>Check local air quality indexes before exercising outdoors.</li>
            <li>Avoid high-traffic areas during peak pollution hours.</li>
            <li>Wear a mask if you live in a highly industrial or dusty area.</li>
          </ul>
          <p>Protecting your lungs is a lifelong commitment. Small changes in your environment can lead to significant improvements in respiratory stamina.</p>
        `,
        content_hi: `
          <p>Aapke phephde lagatar hawa ko filter kar rahe hote hain. Pollution se bachkar hum asthma aur COPD jaisi bimaariyo ke risk ko kam kar sakte hain.</p>
          <h4>Ghar ki Hawa (Indoor Air)</h4>
          <p>Kabhi-kabhi ghar ke andar ki hawa bahar se zyada kharab hoti hai. Isse bachne ke liye khana pakate waqt ventilation rakhein, synthetic air fresheners use na karein aur ho sake toh Air Purifier ka use karein.</p>
          <h4>Bahar Ka Dhyaan:</h4>
          <ul>
            <li>Bahar jaane se pehle local Air Quality Index (AQI) check karein.</li>
            <li>Traffic wale areas me jane se bachein.</li>
            <li>Dusty ya industrial areas me Mask pehnein.</li>
          </ul>
          <p>Ye chote-chote badlaav aapke lungs ko healthy rakhne me bohot bada role play karte hain.</p>
        `
      }
    ],
    videos: [
      { title: "Lung Strength Exercises", id: "5f8a02a6uWw" },
      { title: "Breathing Techniques", id: "u9Q8mREU1S8" }
    ]
  },
  blood: {
    name: "Blood",
    name_hi: "रक्त",
    blogs: [
      {
        id: "blood_iron",
        title: "Iron-Rich Superfoods",
        title_hi: "Iron se Bharpoor Superfoods: Fatigue se Ladein",
        desc: "Combat fatigue by incorporating spinach, lentils, and lean proteins into your diet.",
        image: "https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?auto=format&fit=crop&q=80&w=800",
        caption: "Iron-rich foods like spinach and lentils are essential for energy levels.",
        caption_hi: "पालक और दाल जैसे आयरन से भरपूर खाद्य पदार्थ ऊर्जा के स्तर के लिए आवश्यक हैं।",
        content: `
          <p>Iron is the core of hemoglobin, the protein in red blood cells that carries oxygen to your organs. Without enough iron, you may feel constantly fatigued and breathless.</p>
          <h4>Heme vs. Non-Heme Iron</h4>
          <p>Heme iron (found in meat) is absorbed more easily by the body. Non-heme iron (found in plants) is also excellent but should be eaten with Vitamin C to improve absorption.</p>
          <h4>Top Iron Sources</h4>
          <ul>
            <li>Spinach and kale (pair with lemon juice for Vitamin C).</li>
            <li>Lentils, beans, and chickpeas.</li>
            <li>Lean red meats and poultry.</li>
          </ul>
          <p>If you suspect low iron levels, a simple CBC or Ferritin blood test can confirm your status. Always consult a doctor before starting iron supplements, as too much iron can also be harmful.</p>
        `,
        content_hi: `
          <p>Iron hemoglobin banane ke liye zaroori hai, jo blood cells me oxygen circulation karta hai. Iron ki kami se thakaan aur saans phulne jaisi problem ho sakti hai.</p>
          <h4>Kon sa Iron Behtar Hai?</h4>
          <p>Non-veg sources se milne wala iron (Heme) jaldi absorb hota hai, lekin veggie sources (Non-heme) bhi bohot acche hain. Bas inhe hamesha Vitamin C (jaise nimbu) ke saath khayein taaki absorption behtar ho.</p>
          <h4>Iron ke Best Sources:</h4>
          <ul>
            <li>Palak aur Methi (Kale/Spinach).</li>
            <li>Daalein, Beans aur Kabuli chane.</li>
            <li>Lean meat aur Chicken.</li>
          </ul>
          <p>Agar aapko hamesha thakaan rehti hai, toh doctor se ek baar CBC test zaroori karwayein aur bina salah supplement na lein.</p>
        `
      },
      {
        id: "blood_hydration",
        title: "Hydration & Viscosity",
        title_hi: "Hydration aur Blood Flow: Paani Kyun Hai Zaroori?",
        desc: "Drinking enough water keeps your blood flowing smoothly and improves oxygen delivery.",
        image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&q=80&w=800",
        caption: "Proper hydration keeps your blood flowing smoothly and efficiently.",
        caption_hi: "उचित हाइड्रेशन आपके रक्त को सुचारू और कुशलतापूर्वक प्रवाहित रखता है।",
        content: `
          <p>Your blood is roughly 90% water. Proper hydration is critical for maintaining blood volume and ensuring your heart doesn't have to work overtime to circulate thickened blood.</p>
          <h4>Circulation Benefits</h4>
          <p>When you are hydrated, your blood has the ideal viscosity (thickness). This allows it to flow easily through even the smallest capillaries, delivering nutrients and oxygen to every cell in your body.</p>
          <h4>Hydration Signs</h4>
          <ul>
            <li>Check your urine color; it should be pale yellow.</li>
            <li>Don't wait until you're thirsty to drink; thirst is a late sign of dehydration.</li>
            <li>Increase intake during exercise or hot weather.</li>
          </ul>
          <p>Aim for consistent water intake throughout the day to support your kidneys and cardiovascular system in their filtering and pumping tasks.</p>
        `,
        content_hi: `
          <p>Hamaara khoon lagbhag 90% paani hai. Sahi Hydration blood volume maintain rakhta hai jisse heart ko blood circulat karne me zyada mehnat nahi karni padti.</p>
          <h4>Blood Flow ke Fayde:</h4>
          <p>Jab body me paani sahi hota hai, blood thik se flow karta hai aur body ke sabse chote capillaries tak nutrients aur oxygen pahuncha paata hai.</p>
          <h4>Kaise Check Karein?</h4>
          <ul>
            <li>Urine ka color check karein — ye pale yellow hona chahiye.</li>
            <li>Pyaas lagne ka wait na karein, thoda-thoda paani peete rahein.</li>
            <li>Exercise ya garmi me intake badha dein.</li>
          </ul>
          <p>Din bhar paani peene se kidneys aur cardiovascular system thik se apna kaam kar paate hain.</p>
        `
      }
    ],
    videos: [
      { title: "Improving Blood Flow", id: "06uH9O_E-8U" },
      { title: "Understanding CBC Reports", id: "wYp5iMreXN0" }
    ]
  },
  bones: {
    name: "Bones",
    name_hi: "हड्डियां",
    blogs: [
      {
        id: "bones_calcium",
        title: "Calcium Beyond Dairy",
        title_hi: "Calcium ke Sources: Milk ke Alawa bhi hain Options",
        desc: "Leafy greens and almonds are excellent sources of calcium for bone density.",
        image: "https://images.unsplash.com/photo-1550583760-58688835f216?auto=format&fit=crop&q=80&w=800",
        caption: "Dairy and leafy greens help maintain peak bone density as you age.",
        caption_hi: "डेयरी और हरी पत्तेदार सब्जियां उम्र बढ़ने के साथ हड्डियों के घनत्व को बनाए रखने में मदद करती हैं।",
        content: `
          <p>While milk is the most famous source of calcium, many plant-based foods offer highly absorbable calcium to keep your skeletal structure strong.</p>
          <h4>Why Bone Density Matters</h4>
          <p>As we age, our bodies can start to resorb calcium from bones if we aren't getting enough in our diet. This leads to brittle bones and an increased risk of fractures.</p>
          <h4>Plant-Based Calcium</h4>
          <ul>
            <li>Chia seeds and almonds.</li>
            <li>Fortified plant milks and orange juice.</li>
            <li>Broccoli, bok choy, and canned sardines with bones.</li>
          </ul>
          <p>Don't forget Vitamin D! Your body cannot absorb calcium properly without adequate Vitamin D levels, which can be obtained through sunlight or supplements.</p>
        `,
        content_hi: `
          <p>Sirf doodh (milk) hi nahi, balki bohot saare plant-based foods me bhi accha calcium milta hai jo haddiyo ko majboot rakhta hai.</p>
          <h4>Bone Density Kyun Zaroori Hai?</h4>
          <p>Umar badhne ke saath body haddiyo se calcium nikalne lagti hai agar hum diet me sahi matra me na lein. Isse fractures ka risk badh jata hai.</p>
          <h4>Dairy ke Alawa Sources:</h4>
          <ul>
            <li>Almonds (Badam) aur Chia seeds.</li>
            <li>Fortified orange juice.</li>
            <li>Broccoli aur Bok choy jaise veggies.</li>
          </ul>
          <p>Ek aur baat! Bina Vitamin D ke body calcium absorb nahi kar paayegi, isliye thodi sunlight bhi zaroori hai.</p>
        `
      },
      {
        id: "bones_posture",
        title: "Posture & Spine Health",
        title_hi: "Spine Health: Sahi Posture ki Aadat Daalein",
        desc: "Maintaining correct posture prevents chronic bone pain and structural issues.",
        image: "https://images.unsplash.com/photo-1528744669078-4369ef997e04?auto=format&fit=crop&q=80&w=800",
        caption: "Correct spinal alignment prevents chronic nerve and bone discomfort.",
        caption_hi: "सही स्पाइनल एलाइनमेंट पुरानी नसों और हड्डियों की परेशानी को रोकता है।",
        content: `
          <p>Modern "tech neck" from looking down at phones is a leading cause of early spinal degeneration. Good posture is about more than just looking confident; it's about skeletal alignment.</p>
          <h4>The Impact of Gravity</h4>
          <p>Poor posture puts uneven pressure on your spinal discs and bones. Over years, this can lead to bone spurs, compressed nerves, and chronic back pain that limits mobility.</p>
          <h4>Simple Corrections</h4>
          <ul>
            <li>Keep your ears aligned with your shoulders.</li>
            <li>Engage your core when sitting for long periods.</li>
            <li>Use a standing desk or take "posture breaks" every 30 minutes.</li>
          </ul>
          <p>Strengthening the muscles in your back and shoulders can provide a natural "internal corset" that supports your bones and keeps you upright and pain-free.</p>
        `,
        content_hi: `
          <p>Aajkal phone aur laptop ke zyada use se "tech neck" ki problem badh rahi hai. Sahi posture sirf confidence ke liye nahi, balki spine ko healthy rakhne ke liye zaroori hai.</p>
          <h4>Poor Posture ke Nuksan:</h4>
          <p>Galat posture se spinal discs par pressure padta hai, jisse chronic back pain aur nerve problems ho sakti hain. Isse mobility kam ho jati hai.</p>
          <h4>Kaise Sudharein?</h4>
          <ul>
            <li>Kaandho (shoulders) ko sidha rakhein.</li>
            <li>Zyada der baithne par beech-beech me "posture breaks" lein.</li>
            <li>Core muscles ko strong rakhein.</li>
          </ul>
          <p>Back muscles ki toning aapki spine ko sahi alignment me rakhne me madad karti hai.</p>
        `
      }
    ],
    videos: [
      { title: "Bone Strengthening Workout", id: "8uPX5N-bTz0" },
      { title: "Postural Exercises", id: "0LzRle-94XQ" }
    ]
  },
  diabetes: {
    name: "Diabetes",
    name_hi: "शुगर",
    blogs: [
      {
        id: "diabetes_glycemic",
        title: "Low Glycemic Living",
        title_hi: "Low Glycemic Foods: Sugar Spikes ko Kaise Rokein?",
        desc: "Choosing foods that digest slowly helps prevent dangerous blood sugar spikes.",
        image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&q=80&w=800",
        caption: "Choosing low-glycemic foods prevents dangerous blood sugar spikes.",
        caption_hi: "कम-ग्लाइसेमिक खाद्य पदार्थों को चुनने से खतरनाक रक्त शर्करा के स्पाइक्स को रोका जा सकता है।",
        content: `
          <p>Managing blood sugar is about understanding how fast different carbohydrates turn into glucose. The Glycemic Index (GI) is a powerful tool for anyone looking to stabilize their energy levels.</p>
          <h4>Slow Release Energy</h4>
          <p>Low GI foods like oats, sweet potatoes, and most legumes release glucose slowly into the bloodstream. This prevents the "spike and crash" cycle that puts stress on your pancreas and leads to insulin resistance.</p>
          <h4>Practical Tips</h4>
          <ul>
            <li>Swap white bread for whole-grain or sourdough options.</li>
            <li>Pair fruits with a source of protein (like nuts) to slow down sugar absorption.</li>
            <li>Focus on non-starchy vegetables at every meal.</li>
          </ul>
          <p>Stable blood sugar leads to better mood, consistent energy, and long-term protection against metabolic diseases.</p>
        `,
        content_hi: `
          <p>Blood sugar manage karne ke liye ye samajhna zaroori hai ki kaun sa khana kitni jaldi glucose me badalta hai. Glycemic Index (GI) ise measure karne ka ek asaan tareeka hai.</p>
          <h4>Dhire Release Hone Wali Energy:</h4>
          <p>Oats, sweet potatoes aur pulses (daalein) jaise low GI foods dhire-dhire blood me sugar release karte hain. Isse sudden sugar spikes nahi hote aur energy bani rehti hai.</p>
          <h4>Tips:</h4>
          <ul>
            <li>White bread ki jagah whole-grain bread use karein.</li>
            <li>Falo (fruits) ke saath thode nuts khayein taaki sugar absorption slow ho.</li>
            <li>Har meal me hari sabziyan zaroori shamil karein.</li>
          </ul>
          <p>Stable blood sugar se mood behtar rehta hai aur body metabolic diseases se bachi rehti hai.</p>
        `
      },
      {
        id: "diabetes_fiber",
        title: "Fiber & Sugar Control",
        title_hi: "Fiber: Sugar Level ko Control Karne ka Natural Tariqa",
        desc: "Soluble fiber acts as a natural buffer, slowing down the absorption of sugar.",
        image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=800",
        caption: "Dietary fiber acts as a natural buffer, managing glucose absorption.",
        caption_hi: "आहारीय फाइबर एक प्राकृतिक बफर के रूप में कार्य करता है, जो ग्लूकोज अवशोषण को नियंत्रित करता है।",
        content: `
          <p>Fiber is often called the "forgotten nutrient" in blood sugar management. Soluble fiber, in particular, dissolves in water to form a gel-like substance that slows digestion.</p>
          <h4>The Buffer Effect</h4>
          <p>By slowing the rate at which food leaves your stomach, fiber ensures that sugar hits your bloodstream in a slow, manageable trickle rather than a sudden flood. This reduces the amount of insulin your body needs to produce.</p>
          <h4>High-Fiber Heroes</h4>
          <ul>
            <li>Beans, peas, and lentils.</li>
            <li>Apples, citrus fruits, and berries.</li>
            <li>Oats and barley.</li>
          </ul>
          <p>Aim for 25-35 grams of fiber daily. Remember to increase your water intake as you add more fiber to your diet to keep your digestive system moving smoothly.</p>
        `,
        content_hi: `
          <p>Blood sugar management me Fiber ko aksar bhool jaya jata hai. Soluble fiber paani me ghul kar gel ki tarah ban jata hai jo digestion ko slow karta hai.</p>
          <h4>Buffer Effect Kya Hai?</h4>
          <p>Fiber khane se sugar blood me ek dam se nahi balki dhire-dhire pahunchti hai. Isse body ko zyada insulin nahi banana padta.</p>
          <h4>High-Fiber Foods:</h4>
          <ul>
            <li>Daal, chane aur matar (Legumes).</li>
            <li>Apple aur Santra (Citrus fruits).</li>
            <li>Oats aur Daliya.</li>
          </ul>
          <p>Rozana kam se kam 25-35 grams fiber lein. Fiber badhane ke saath paani zyada peena na bhulein taaki digestion sahi rahe.</p>
        `
      }
    ],
    videos: [
      { title: "Type 2 Diabetes Diet", id: "0L3I5u9X6dU" },
      { title: "Walking After Meals", id: "8M5O9L3U0XQ" }
    ]
  }
};

window.HEALTH_TIPS_DATA = HEALTH_TIPS_DATA;
