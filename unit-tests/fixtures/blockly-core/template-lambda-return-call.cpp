#include <iostream>
using namespace std;
int twice(int x){return x*2;}
int main(){auto f=[](int x){return twice(x);};cout<<f(2);return 0;}
