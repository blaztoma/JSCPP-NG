const headers = '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <algorithm>\n#include <functional>\n#include <sstream>\n#include <iomanip>\n#include <iterator>\n#include <cstddef>\nusing namespace std;\n';
const cases = [];
const add = (id, body, expected, before = '') => cases.push({id: 'edge-' + id, source: headers + before + '\nint main(){' + body + '\n}', expected});
add('npos-unsigned', 'string s="a";size_t p=s.find("z");cout<<(p==string::npos)<<" "<<string::npos<<" "<<(string::npos+1)<<" "<<(s.find("",2)==string::npos)<<" "<<s.find("",1);', '1 18446744073709551615 0 1 1');
add('map-self-assignment', 'map<string,int>a={{"b",2},{"a",1}};a=a;map<string,int>b=a;b["a"]=9;b.erase("b");cout<<a.size()<<" "<<a.at("a")<<" "<<b.size()<<" "<<b.at("a");b=map<string,int>();cout<<" "<<b.size();', '2 1 1 9 0');
add('map-value-reference-return', 'map<string,int>a={{"x",1}};auto b=copy(a);change(a);cout<<a.at("x")<<" "<<b.at("x")<<" "<<read(a);', '3 9 3', 'map<string,int> copy(map<string,int> a){a["x"]=9;return a;}void change(map<string,int>&a){a["x"]=3;}int read(const map<string,int>&a){return a.at("x");}');
add('nested-map-copy', 'map<string,vector<map<string,int>>>a;a["x"]=vector<map<string,int>>(2);a["x"][0]["k"]=4;auto b=a;b["x"][0]["k"]=9;cout<<a["x"][0]["k"]<<" "<<a["x"][1]["k"]<<" "<<b["x"][0]["k"];', '4 0 9');
add('map-user-constructor', 'map<int,A>a;cout<<a[0].x<<" "<<a[0].s;', '7 ready', 'struct A{int x;string s;A():x(7),s("ready") {}};');
add('insert-assign-results', 'map<string,vector<int>>a;vector<int>v={1,2};auto p=a.insert_or_assign("x",v);v[0]=9;cout<<p.second<<" "<<p.first->second[0]<<" ";auto q=a.insert_or_assign("x",v);v[0]=8;cout<<q.second<<" "<<a["x"][0]<<" ";auto r=a.insert(make_pair(string("x"),v));cout<<r.second<<" "<<r.first->second[0];', '1 1 0 9 0 9');
add('map-insertion-order', 'map<string,int>a;vector<string>keys;for(string k:vector<string>{"b","a","b","c"}){auto p=a.insert_or_assign(k,2);if(p.second)keys.push_back(k);}for(auto p:a)cout<<p.first;cout<<" ";for(string k:keys)cout<<k;', 'abc bac');
add('explicit-template-conversions-cache', 'cout<<min<int>(3.9,2.1)<<" "<<min<double>(3.9,2.1)<<" "<<clamp<int>(4.9,1.0,3.8)<<" "<<min<int>(3.9,2.1);', '2 2.1 3 2');
add('template-nested-precedence', 'vector<vector<int>>a=vector<vector<int>>(2,vector<int>(3,4));a[0][0]=8;int x=2,y=3;cout<<a[1][0]<<" "<<(x<y)<<" "<<(y>x)<<" "<<(16>>2)<<" "<<min<int>(7,clamp<int>(9,1,6));', '4 1 1 4 6');
add('template-qualified-functor', 'std::vector<int>a=std::vector<int>(3,2);a[0]=1;std::sort(a.begin(),a.end(),std::greater<int>());cout<<a[0]<<a[1]<<a[2]<<" "<<std::min<long long>(7,4);', '221 4');
add('rfind-boundaries', 'string s="ababa";cout<<s.rfind("aba")<<" "<<s.rfind("aba",1)<<" "<<s.rfind("",99)<<" "<<s.rfind("",2)<<" "<<(s.rfind("ababaX")==string::npos)<<" "<<s.rfind(\'a\',0)<<" "<<s.rfind("bc",string::npos,1);', '2 0 5 2 1 0 3');
add('text-search-embedded-nul', 'char raw[]={\'a\',0,\'b\',0};string s(raw,raw+4);string n(raw+1,raw+3);cout<<s.size()<<" "<<s.find(n)<<" "<<s.rfind(\'\\0\')<<" "<<s.rfind(raw+1,string::npos,2);', '4 1 3 1');
add('text-erase-copy', 'string a="abcde",b=a,c=a.substr(1,3);b.erase(1,2);c[0]=\'X\';cout<<a<<" "<<b<<" "<<c<<" ";b.erase(b.size());cout<<b<<" ";b.erase();cout<<b.size();', 'abcde ade Xcd ade 0');
add('trim-character-set', 'string s="\\t a \\n";cout<<s.find_first_not_of(" \\t")<<" "<<s.find_last_not_of(" \\n")<<" "<<(string("   ").find_first_not_of(\' \')==string::npos)<<" "<<string("").rfind("");', '2 2 1 0');
add('sstream-format-persistence', 'ostringstream a,b;a<<setfill(\'0\')<<setw(4)<<7<<8<<" "<<fixed<<setprecision(2)<<2.5<<" "<<3.0;b<<2.5;cout<<a.str()<<"|"<<b.str();', '00078 2.50 3.00|2.5');
add('sstream-str-copy-reset', 'ostringstream s;s<<"abc";string a=s.str();a[0]=\'X\';s<<"d";cout<<a<<" "<<s.str()<<" ";s.str("hello");s<<"Y";cout<<s.str()<<" ";s.str("");s<<2;cout<<s.str();', 'Xbc abcd Yello 2');
add('sstream-read-after-write', 'stringstream s;s<<12<<" "<<"hi";int n;string word;s>>n>>word;cout<<n<<" "<<word<<" "<<s.eof()<<" ";s>>word;cout<<s.fail()<<" ";s.clear();s.str("7");s>>n;cout<<n<<" "<<s.eof();', '12 hi 1 1 7 1');
add('sstream-empty-lines', 'istringstream s("\\nA\\n\\nB");string line;while(getline(s,line))cout<<"["<<line<<":"<<line.size()<<"]";cout<<s.eof()<<s.fail();', '[:0][A:1][:0][B:1]11');
add('sstream-empty-and-eof', 'istringstream a("");int n=9;a>>n;cout<<a.eof()<<a.fail()<<" "<<n<<" ";istringstream b("3");b>>n;cout<<n<<b.eof()<<b.fail()<<" ";b>>n;cout<<n<<b.eof()<<b.fail();', '11 9 310 311');
add('sstream-char-buffer-limit', 'istringstream s("abcd\\n");char b[3];s.getline(b,3);cout<<b<<" "<<s.fail()<<" ";s.clear();cout<<s.get();', 'ab 1 99');
add('sstream-char-buffer-exact', 'istringstream s("ab\\n\\n");char b[3];s.getline(b,3);cout<<b<<" "<<s.fail()<<" ";s.getline(b,3);cout<<b<<" "<<s.fail()<<" ";s.getline(b,3);cout<<s.eof()<<s.fail();', 'ab 0  0 11');
add('vector-front-back-const', 'vector<int>a={1,2};a.front()=3;a.back()=4;const vector<int>b=a;cout<<b.front()<<" "<<b.back()<<" "<<a[0];', '3 4 3');
add('vector-repeat-copy', 'vector<vector<string>>a(2,vector<string>(2,string("Hi")));a[0][0][0]=\'X\';cout<<a[0][0]<<" "<<a[0][1]<<" "<<a[1][0]<<" ";vector<int>e(0,7);cout<<e.size();', 'Xi Hi Hi 0');
add('vector-reverse-sentinels', 'vector<int>a;cout<<(a.rbegin()==a.rend())<<" "<<(find(a.rbegin(),a.rend(),9)==a.rend())<<" ";a.push_back(4);auto p=a.rbegin();cout<<*p<<" "<<(p.base()==a.end())<<" ";++p;cout<<(p==a.rend())<<" ";--p;cout<<*p;', '1 1 4 1 1 4');
add('vector-reverse-arithmetic', 'vector<int>a={1,2,3};auto p=a.rbegin();cout<<*(p+1)<<" "<<(a.rend()-p)<<" "<<*(a.rend()-1)<<" ";*p=7;cout<<a.back();', '2 3 1 7');
add('vector-assign-and-erase', 'vector<int>a={1,2,3,4},b;b.assign(a.begin()+1,a.end()-1);auto p=a.erase(a.end()-1);cout<<b[0]<<b[1]<<" "<<(p==a.end())<<" "<<a.back()<<" ";a.erase(a.begin(),a.end());cout<<a.empty();', '23 1 3 1');
add('sort-copy-stable', 'vector<string>a={"b","A","a","B"},b=a;stable_sort(b.begin(),b.end(),[](string x,string y){transform(x.begin(),x.end(),x.begin(),[](char c){return (char)tolower(c);});transform(y.begin(),y.end(),y.begin(),[](char c){return (char)tolower(c);});return x<y;});for(string x:a)cout<<x;cout<<" ";for(string x:b)cout<<x;', 'bAaB AabB');
add('lambda-local-arithmetic-call', 'auto a=[](int x){auto n=twice(x);return n+1;};cout<<calls<<" "<<a(3)<<" "<<calls;', '0 7 1', 'int calls=0;int twice(int x){calls++;return x*2;}');
add('lambda-reference-comparator', 'vector<string>a={"cc","b","aa"};stable_sort(a.begin(),a.end(),[](const string&x,const string&y){return x.size()<y.size();});for(string x:a)cout<<x<<" ";', 'b cc aa ');
add('lexicographical-ranges', 'vector<int>a={1,2},b={1,2,3};cout<<lexicographical_compare(a.begin(),a.end(),b.begin(),b.end())<<" "<<lexicographical_compare(a.begin(),a.end(),a.begin(),a.end())<<" "<<lexicographical_compare(a.begin(),a.begin(),a.begin(),a.end());', '1 0 1');

const rejected = [
    {id:'const-vector-front', body:'const vector<int>a={1};a.front()=2;', error:/constant|No matching function/},
    {id:'const-vector-back', body:'const vector<int>a={1};a.back()=2;', error:/constant|No matching function/},
    {id:'const-reverse-write', body:'const vector<int>a={1};*a.rbegin()=2;', error:/constant|No matching function/},
    {id:'empty-front', body:'vector<int>a;cout<<a.front();', error:/empty/},
    {id:'dereference-rend', body:'vector<int>a={1};cout<<*a.rend();', error:/rend/},
    {id:'pointer-before-begin', body:'vector<int>a={1};auto p=a.begin()-1;', error:/out of range/},
    {id:'erase-past-end', body:'string a="x";a.erase(2);', error:/out of range/},
    {id:'uninitialized-stays-uninitialized', body:'int n;cout<<n;', error:/uninitialised/},
    {id:'lambda-capture-explicitly-rejected', body:'int n=3;auto f=[n](int x){return x+n;};cout<<f(2);', error:/capture/},
    {id:'lambda-inconsistent-return', body:'auto f=[](int x){if(x)return 1;return 2.5;};cout<<f(0);', error:/inconsistent return/},
];
module.exports = {cases, rejected: rejected.map(c => ({...c, source:headers+'int main(){'+c.body+'}'}))};
