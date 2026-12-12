#include <iostream>
#include <map>
#include <string>
using namespace std;

int main(){map<string,int> a={{"x",1}};map<string,int>& ref=a;ref["x"]+=2;map<string,int> b=a;b["x"]=9;cout<<a["x"]<<" "<<b["x"];return 0;}
