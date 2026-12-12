module.exports = [
    ['constructors, defaults, overloads, initializer order and per-instance initialization', `
int constructionCount=0; int next(){constructionCount++;return constructionCount;}
class Counter { int value; int serial=next(); public:
 Counter(int value=4):value(value){} Counter(int a,int b):value(a+b){}
 int get() const{return value;} int id() const{return serial;}
 void add(int amount){value+=amount;} void add(){add(1);}
};
int main(){Counter a;Counter b(2,3);Counter c{8};a.add();b.add(2);
cout<<a.get()<<" "<<b.get()<<" "<<c.get()<<" "<<a.id()<<" "<<b.id()<<" "<<c.id()<<endl;return 0;}`, '5 7 8 1 2 3\n'],
    ['this, object pointers, nesting, recursion and local shadowing', `
class Box { int value; public: Box(int value):value(value){} int get(){return value;}
 int sum(Box& other){int value=2;return value+this->value+other.get();}
 int fact(int n){if(n<2)return 1;return n*fact(n-1);}
};
int main(){Box a(3);Box b(5);Box* p=&a;cout<<p->get()<<" "<<a.sum(b)<<" "<<a.fact(5)<<endl;return 0;}`, '3 10 120\n'],
    ['implicit copy, assignment, reference parameters and owned collection storage', `
class Box { public: int value; vector<int> data; string name;
 Box(int n):value(n),data{1,2},name("abc"){} void change(){value++;data[0]++;name[0]='z';}
};
void byValue(Box box){box.change();} void byRef(Box& box){box.change();}
int main(){Box a(3);Box b=a;Box c(a);b.change();c=a;c.change();byValue(a);
cout<<a.value<<" "<<a.data[0]<<" "<<a.name<<" "<<b.value<<" "<<b.data[0]<<" "<<b.name<<" ";
byRef(a);Box& alias=a;alias.value++;cout<<a.value<<" "<<a.data[0]<<" "<<c.value<<endl;return 0;}`, '3 1 abc 4 2 zbc 5 2 4\n'],
    ['class objects in vectors, by-value and reference iteration', `
class Box {public:int n;Box(int n):n(n){} void add(){n++;}};
int main(){Box original(3);vector<Box> boxes={original,Box(5)};boxes.push_back(original);
for(Box b:boxes)b.add();for(Box& b:boxes)b.add();
cout<<original.n;for(Box& b:boxes)cout<<" "<<b.n;cout<<endl;return 0;}`, '3 4 6 4\n'],
    ['struct aggregates, methods, default fields, arrays and omitted members', `
struct Point {int x;int y=7;int sum(){return x+y;}};
int main(){Point a{2,3};Point b{4};Point c{};Point points[2]={{1,2},{3,4}};
cout<<a.sum()<<" "<<b.sum()<<" "<<c.sum()<<" "<<points[1].sum()<<endl;return 0;}`, '5 11 7 7\n'],
    ['const methods and reference returns', `
class Box {int n;public:Box(int n):n(n){} int get()const{return n;} int& ref(){return n;}};
int read(const Box& box){return box.get();}
int main(){Box a(2);a.ref()=8;const Box b(3);const Box& c=a;
cout<<a.get()<<" "<<b.get()<<" "<<c.get()<<" "<<read(a)<<endl;return 0;}`, '8 3 8 8\n'],
    ['member initializer order and same-class private access', `
class Box {int a;int b;public:Box(int n):b(a+1),a(n){} int sum(Box& x){return a+x.b;}};
int main(){Box a(2);Box b(4);cout<<a.sum(b)<<endl;return 0;}`, '7\n'],
    ['receiver expression is evaluated once', `
class Box {public:int n=0;void add(){n++;}};Box b;int calls=0;
Box& get(){calls++;return b;}
int main(){get().add();cout<<calls<<" "<<b.n<<endl;return 0;}`, '1 1\n'],
    ['object return by value is independent', `
class Box {public:int n=1;Box copy(){return *this;}};Box b;
Box copy(){return b;}
int main(){Box a=copy();a.n=8;Box c=b.copy();c.n=9;cout<<b.n<<" "<<a.n<<" "<<c.n<<endl;return 0;}`, '1 8 9\n'],
    ['nested objects and default constructors', `
class Inner {public:int n;Inner(int n=6):n(n){}};
class Outer {public:Inner a;Inner b;Outer():b(9){}};
int main(){Outer a;Outer b=a;b.a.n=3;cout<<a.a.n<<" "<<a.b.n<<" "<<b.a.n<<endl;return 0;}`, '6 9 3\n'],
    ['default arguments run per call and use their declared type', `
int n=0;int next(){n++;return n;}
struct A{double x;A(double x=next()):x(x){} int read(int value=next()){return value;}};
int main(){A a;A b;cout<<a.x<<" "<<b.x<<" "<<a.read()<<" "<<a.read()<<endl;return 0;}`, '1 2 3 4\n'],
    ['empty and nonempty lists convert to vector parameters', `
struct A{vector<int> values;A(vector<int> values):values(values){} int size(){return values.size();}};
int size(vector<int> v){return v.size();}
int main(){A a({});A b({1,2,3});cout<<a.size()<<" "<<b.size()<<" "<<size({})<<" "<<size({2,3})<<endl;return 0;}`, '0 3 0 2\n'],
    ['aggregate parameters preserve defaults and nested lists', `
int calls=0;int next(){calls++;return calls;}
struct A{int n=next();vector<int> values;};int read(A a){return a.n+a.values.size();}
int main(){cout<<read({4,{1,2}})<<" "<<calls<<" "<<read({})<<" "<<calls<<endl;return 0;}`, '6 0 1 1\n'],
    ['vector growth constructs only live class objects', `
int constructionCount=0;struct A{int n;A(int n=7):n(n){constructionCount++;}};
int main(){vector<A> a;a.push_back(A(3));a.insert(a.begin(),A(2));a.insert(a.begin(),{A(4),A(5)});
cout<<constructionCount<<" "<<a.size();for(A& v:a)cout<<" "<<v.n;vector<A> b(2);cout<<" "<<constructionCount<<endl;return 0;}`, '4 4 4 5 2 3 6\n'],
    ['raw pointers remain aliases while class vectors and strings are copied', `
struct A{int* pointer;vector<int> data;string text;A(int* p):pointer(p),data{1},text("abc"){} };
int main(){int n=2;A a(&n);A b=a;*b.pointer=8;b.data[0]=7;b.text[0]='z';
cout<<*a.pointer<<" "<<a.data[0]<<" "<<a.text<<endl;return 0;}`, '8 1 abc\n'],
    ['const references observe mutations through another alias', `
struct A{int n=1;};int read(const A& a,A& b){b.n=4;return a.n;}
int main(){A a;cout<<read(a,a)<<endl;return 0;}`, '4\n'],
    ['global value returns do not expose the original object', `
struct A{int n=1;void change(){n=8;}};A a;A copy(){return a;}
int main(){copy().change();cout<<a.n<<endl;return 0;}`, '1\n'],
    ['brace member initializers and value initialization', `
struct Values{int x{3};int* p{};int a[2]={4,5};};
class Zero{int n;public:int get(){return n;}};
int main(){Values a{};Zero z{};vector<Zero> zeros(2);int* empty=nullptr;cout<<a.x<<" "<<(a.p==empty)<<" "<<a.a[1]<<" "<<z.get()<<" "<<zeros[0].get()<<endl;return 0;}`, '3 1 5 0 0\n'],
    ['constructors retain the identity of this and nested objects', `
struct Self{Self* p;Self():p(this){}bool owns(){return p==this;}};
struct Outer{Self value;Outer():value(){}};
int main(){Self a;Self b=Self();Self c(a);Outer o;cout<<a.owns()<<" "<<b.owns()<<" "<<c.owns()<<" "<<o.value.owns()<<" "<<Self().owns()<<endl;return 0;}`, '1 1 0 1 1\n'],
];
