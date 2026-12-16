# EXPERIMENTAL-CODE-AND-PROTOTYPE-GUIDE

প্রকল্প: সত্যের সন্ধানে সব সময়
শাখা: integration/modern-safety-live

এই শ্রেণির ফাইল/কোড পরীক্ষামূলক। এগুলো production-ready নয় এবং main branch বা live website-এ প্রকাশ করা যাবে না, যতক্ষণ না review, security test এবং মালিকের স্পষ্ট অনুমতি সম্পন্ন হয়।

## নিয়ম
1. নতুন prototype বা proof-of-concept ফাইলের নামে EXPERIMENTAL- prefix ব্যবহার করুন।
2. পরীক্ষা সফল হলেও আলাদা করে production implementation ও code review করতে হবে।
3. বাস্তব Facebook/YouTube stream key, OAuth token, password বা service-role key কখনো prototype বা public repository-তে লিখবেন না।
4. Supabase migration কেবল draft হিসেবে রাখুন; মালিকের অনুমতি ছাড়া চালাবেন না।
5. prototype-এ mock/test data ব্যবহার করুন; আসল দর্শক বা প্রতিনিধির তথ্য অপ্রয়োজনীয়ভাবে ব্যবহার করবেন না।
6. পরীক্ষা/ফলাফল TEST-RESULTS-AND-VALIDATION.md-এ লিখুন।
7. অসম্পূর্ণ prototype-কে সম্পন্ন feature হিসেবে উপস্থাপন করবেন না।
